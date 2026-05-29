import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.charger_spec import ChargerSpec
from app.models.tariff_table import TariffTable
from app.models.simulator_config import SimulatorAdjustmentFactors
from app.models.generated_report import GeneratedReport
from app.models.saved_session import SavedSession
from app.schemas.common import ReportOut, SavedSessionOut
from app.schemas.simulator import (
	DepotPlan,
	EnergyBreakdown,
	SimulatorReportCreate,
	SimulatorRequest,
	SimulatorResult,
	SimulatorSessionCreate,
)
from app.services.audit_service import log as log_audit
from app.services.google_drive_service import has_google_drive_credentials, upload_pdf
from app.services.pdf_service import render_generic_report
from app.services.simulator_service import (
	calc_adjusted_energy,
	calc_demand_upgrade_kva,
	calc_depot_capex,
	calc_end_soc,
	calc_min_chargers,
	calc_monthly_demand_cost,
	calc_panel_upgrade_cost,
	get_feasibility_verdict,
)

router = APIRouter()


@router.post("/route", response_model=SimulatorResult)
async def simulate_route(payload: SimulatorRequest, db: AsyncSession = Depends(get_db)):
	route = payload.route
	depot = payload.depot

	vehicle = await db.scalar(select(BydVehicle).where(BydVehicle.id == route.vehicle_id))
	if not vehicle:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")

	charger = await db.scalar(select(ChargerSpec).where(ChargerSpec.id == depot.preferred_charger_id))
	if not charger:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charger not found")

	tariff = await db.scalar(select(TariffTable).where(TariffTable.is_current.is_(True)))
	if not tariff:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tariff not found")

	sim_config = await db.scalar(select(SimulatorAdjustmentFactors))
	if not sim_config:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Simulator configuration not found")

	departure_hour = int(route.departure_time.split(":")[0])
	elevation_gain = route.elevation_gain_m or 0
	elevation_loss = route.elevation_loss_m or 0

	adjusted_energy = calc_adjusted_energy(
		route_distance_km=route.route_distance_km,
		base_consumption_kwh_km=float(vehicle.base_consumption_kwh_km or 0),
		payload_kg=route.payload_kg,
		payload_capacity_kg=float(vehicle.payload_kg or 0),
		elevation_gain_m=elevation_gain,
		elevation_loss_m=elevation_loss,
		departure_hour=departure_hour,
		passenger_count=route.passenger_count,
		payload_factor_pct=float(sim_config.payload_factor_pct),
		elevation_kwh_per_m=float(sim_config.elevation_kwh_per_m),
		ac_load_factor_day=float(sim_config.ac_load_factor_day),
		ac_load_factor_night=float(sim_config.ac_load_factor_night),
		urban_factor=float(sim_config.urban_factor),
		highway_factor=float(sim_config.highway_factor),
		passenger_factor_pct=float(sim_config.passenger_factor_pct),
		regen_recovery_factor=float(sim_config.regen_recovery_factor),
	)
	total_trip_energy = adjusted_energy * route.trip_frequency_per_day
	start_soc_pct = depot.target_soc_pct
	end_soc = calc_end_soc(start_soc_pct, total_trip_energy, float(vehicle.battery_capacity_kwh or 0))
	verdict, explanation = get_feasibility_verdict(
		end_soc,
		float(sim_config.min_safe_soc_buffer_pct),
		float(vehicle.base_consumption_kwh_km or 0),
		float(vehicle.battery_capacity_kwh or 0),
	)

	energy_needed_per_vehicle = (
		(depot.target_soc_pct - depot.actual_return_soc_pct) / 100.0
		* float(vehicle.battery_capacity_kwh or 0)
	)
	charge_time_hours = energy_needed_per_vehicle / float(charger.power_kw or 1)
	chargers_needed = calc_min_chargers(
		fleet_size=depot.fleet_size,
		charge_time_hours=charge_time_hours,
		available_hours=depot.charging_hours_available,
	)
	total_kw = chargers_needed * float(charger.power_kw or 0)
	upgrade_kva = calc_demand_upgrade_kva(total_kw, depot.existing_kva)
	charger_capex = calc_depot_capex(
		float(charger.unit_cost_lkr or 0),
		float(charger.civil_works_cost_lkr or 0),
		chargers_needed,
	)
	panel_upgrade_capex = 0.0
	if sim_config.panel_upgrade_cost_lkr_per_kva and upgrade_kva > 0:
		panel_upgrade_capex = calc_panel_upgrade_cost(upgrade_kva, float(sim_config.panel_upgrade_cost_lkr_per_kva))
	capex = charger_capex + panel_upgrade_capex
	monthly_energy = depot.fleet_size * energy_needed_per_vehicle * depot.working_days_month
	effective_rate = float(tariff.base_rate_per_kwh) + float(tariff.fuel_adj_surcharge or 0)
	
	# Use SimulatorConfig CEB demand charge if available, otherwise fall back to tariff
	monthly_demand_cost = 0.0
	if sim_config.ceb_demand_charge_lkr_per_kva:
		monthly_demand_cost = calc_monthly_demand_cost(total_kw, float(sim_config.ceb_demand_charge_lkr_per_kva))
	else:
		monthly_demand_cost = (total_kw / 0.85) * float(tariff.demand_charge_kva or 0)
	
	monthly_cost = (
		monthly_energy * effective_rate
		+ monthly_demand_cost
		+ float(tariff.fixed_charge_month or 0)
	)
	savings = (depot.diesel_equivalent_cost_lkr or 0) - monthly_cost
	payback = int(capex / savings) if savings > 0 else 0

	energy_breakdown = [
		EnergyBreakdown(label="Base consumption", value=route.route_distance_km * float(vehicle.base_consumption_kwh_km or 0)),
		EnergyBreakdown(label="Adjusted trip", value=adjusted_energy),
		EnergyBreakdown(label="Total daily energy", value=total_trip_energy),
	]

	return SimulatorResult(
		verdict=verdict,
		explanation=explanation,
		start_soc_pct=start_soc_pct,
		end_soc_pct=max(end_soc * 100, 0),
		buffer_pct=float(sim_config.min_safe_soc_buffer_pct),
		energy_breakdown=energy_breakdown,
		depot_plan=DepotPlan(
			chargers_needed=chargers_needed,
			capex_lkr=capex,
			upgrade_kva=upgrade_kva,
			monthly_cost_lkr=monthly_cost,
			payback_months=payback,
		),
	)


@router.post("/depot-planner", response_model=SimulatorResult)
async def depot_planner(payload: SimulatorRequest, db: AsyncSession = Depends(get_db)):
	"""
	Multi-vehicle depot planning: simulates optimal charger count and cost for a depot.
	Similar to /route but optimized for multiple vehicles and bulk charging scenarios.
	"""
	route = payload.route
	depot = payload.depot

	vehicle = await db.scalar(select(BydVehicle).where(BydVehicle.id == route.vehicle_id))
	if not vehicle:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")

	charger = await db.scalar(select(ChargerSpec).where(ChargerSpec.id == depot.preferred_charger_id))
	if not charger:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charger not found")

	tariff = await db.scalar(select(TariffTable).where(TariffTable.is_current.is_(True)))
	if not tariff:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tariff not found")

	sim_config = await db.scalar(select(SimulatorAdjustmentFactors))
	if not sim_config:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Simulator configuration not found")

	departure_hour = int(route.departure_time.split(":")[0])
	elevation_gain = route.elevation_gain_m or 0
	elevation_loss = route.elevation_loss_m or 0

	adjusted_energy = calc_adjusted_energy(
		route_distance_km=route.route_distance_km,
		base_consumption_kwh_km=float(vehicle.base_consumption_kwh_km or 0),
		payload_kg=route.payload_kg,
		payload_capacity_kg=float(vehicle.payload_kg or 0),
		elevation_gain_m=elevation_gain,
		elevation_loss_m=elevation_loss,
		departure_hour=departure_hour,
		passenger_count=route.passenger_count,
		payload_factor_pct=float(sim_config.payload_factor_pct),
		elevation_kwh_per_m=float(sim_config.elevation_kwh_per_m),
		ac_load_factor_day=float(sim_config.ac_load_factor_day),
		ac_load_factor_night=float(sim_config.ac_load_factor_night),
		urban_factor=float(sim_config.urban_factor),
		highway_factor=float(sim_config.highway_factor),
		passenger_factor_pct=float(sim_config.passenger_factor_pct),
		regen_recovery_factor=float(sim_config.regen_recovery_factor),
	)
	total_trip_energy = adjusted_energy * route.trip_frequency_per_day
	start_soc_pct = depot.target_soc_pct
	end_soc = calc_end_soc(start_soc_pct, total_trip_energy, float(vehicle.battery_capacity_kwh or 0))
	verdict, explanation = get_feasibility_verdict(
		end_soc,
		float(sim_config.min_safe_soc_buffer_pct),
		float(vehicle.base_consumption_kwh_km or 0),
		float(vehicle.battery_capacity_kwh or 0),
	)

	energy_needed_per_vehicle = (
		(depot.target_soc_pct - depot.actual_return_soc_pct) / 100.0
		* float(vehicle.battery_capacity_kwh or 0)
	)
	charge_time_hours = energy_needed_per_vehicle / float(charger.power_kw or 1)
	chargers_needed = calc_min_chargers(
		fleet_size=depot.fleet_size,
		charge_time_hours=charge_time_hours,
		available_hours=depot.charging_hours_available,
	)
	total_kw = chargers_needed * float(charger.power_kw or 0)
	upgrade_kva = calc_demand_upgrade_kva(total_kw, depot.existing_kva)
	
	# Calculate CAPEX: charger costs + panel upgrade cost based on config
	charger_capex = calc_depot_capex(
		float(charger.unit_cost_lkr or 0),
		float(charger.civil_works_cost_lkr or 0),
		chargers_needed,
	)
	# Use SimulatorConfig panel upgrade cost per kVA if available
	panel_upgrade_capex = 0.0
	if sim_config.panel_upgrade_cost_lkr_per_kva and upgrade_kva > 0:
		panel_upgrade_capex = calc_panel_upgrade_cost(upgrade_kva, float(sim_config.panel_upgrade_cost_lkr_per_kva))
	capex = charger_capex + panel_upgrade_capex
	
	monthly_energy = depot.fleet_size * energy_needed_per_vehicle * depot.working_days_month
	effective_rate = float(tariff.base_rate_per_kwh) + float(tariff.fuel_adj_surcharge or 0)
	
	# Use SimulatorConfig CEB demand charge if available, otherwise fall back to tariff
	monthly_demand_cost = 0.0
	if sim_config.ceb_demand_charge_lkr_per_kva:
		monthly_demand_cost = calc_monthly_demand_cost(total_kw, float(sim_config.ceb_demand_charge_lkr_per_kva))
	else:
		monthly_demand_cost = (total_kw / 0.85) * float(tariff.demand_charge_kva or 0)
	
	monthly_cost = (
		monthly_energy * effective_rate
		+ monthly_demand_cost
		+ float(tariff.fixed_charge_month or 0)
	)
	savings = (depot.diesel_equivalent_cost_lkr or 0) - monthly_cost
	payback = int(capex / savings) if savings > 0 else 0

	energy_breakdown = [
		EnergyBreakdown(label="Base consumption", value=route.route_distance_km * float(vehicle.base_consumption_kwh_km or 0)),
		EnergyBreakdown(label="Adjusted trip", value=adjusted_energy),
		EnergyBreakdown(label="Total daily energy", value=total_trip_energy),
	]

	return SimulatorResult(
		verdict=verdict,
		explanation=explanation,
		start_soc_pct=start_soc_pct,
		end_soc_pct=max(end_soc * 100, 0),
		buffer_pct=float(sim_config.min_safe_soc_buffer_pct),
		energy_breakdown=energy_breakdown,
		depot_plan=DepotPlan(
			chargers_needed=chargers_needed,
			capex_lkr=capex,
			upgrade_kva=upgrade_kva,
			monthly_cost_lkr=monthly_cost,
			payback_months=payback,
		),
	)


@router.post("/sessions", response_model=SavedSessionOut)
async def save_session(
	payload: SimulatorSessionCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	session = SavedSession(
		user_id=current_user.id,
		session_name=payload.session_name,
		module="simulator",
		input_snapshot=payload.input_snapshot,
		output_snapshot=payload.output_snapshot,
		data_versions=payload.data_versions,
	)
	db.add(session)
	await db.commit()
	await db.refresh(session)
	return session


@router.get("/sessions", response_model=list[SavedSessionOut])
async def list_sessions(
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	result = await db.execute(
		select(SavedSession).where(
			SavedSession.user_id == current_user.id,
			SavedSession.module == "simulator",
		)
	)
	return result.scalars().all()


@router.get("/sessions/{session_id}", response_model=SavedSessionOut)
async def get_session(
	session_id: str,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	result = await db.scalar(
		select(SavedSession).where(
			SavedSession.id == uuid.UUID(session_id),
			SavedSession.user_id == current_user.id,
			SavedSession.module == "simulator",
		)
	)
	if not result:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
	return result


@router.post("/reports", response_model=ReportOut)
async def create_report(
	payload: SimulatorReportCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	if not has_google_drive_credentials():
		raise HTTPException(
			status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
			detail="Google Drive is not configured. Set GOOGLE_API_TOKEN in backend/.env using the setup JSON.",
		)

	pdf_bytes = render_generic_report(
		title="Simulator Report",
		input_snapshot=payload.input_snapshot,
		output_snapshot=payload.output_snapshot,
		data_versions=payload.data_versions,
	)
	file_name = f"simulator-report-{current_user.id}-{uuid.uuid4()}.pdf"

	try:
		file_id = upload_pdf(file_name, pdf_bytes)
	except RuntimeError as exc:
		raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

	report = GeneratedReport(
		user_id=current_user.id,
		session_id=payload.session_id,
		report_type="simulator",
		file_id=file_id,
		input_snapshot=payload.input_snapshot,
		data_versions=payload.data_versions or {},
	)
	db.add(report)
	await db.flush()
	await log_audit(
		db,
		str(current_user.id),
		action="report_generated",
		entity_type="generated_report",
		entity_id=str(report.id),
		metadata={"report_type": "simulator"},
	)
	await db.commit()
	await db.refresh(report)
	return report
