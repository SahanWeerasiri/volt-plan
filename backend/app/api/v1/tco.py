import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.charger_spec import ChargerSpec
from app.models.financing_partner import FinancingPartner
from app.models.reference_data_config import ReferenceDataConfig
from app.models.tariff_table import TariffTable
from app.models.generated_report import GeneratedReport
from app.models.saved_session import SavedSession
from app.schemas.common import ReportOut, SavedSessionOut
from app.schemas.tco import (
	TcoCalculateRequest,
	TcoReportCreate,
	TcoResult,
	TcoSessionCreate,
	TcoYearRow,
)
from app.services.audit_service import log as log_audit
from app.services.google_drive_service import has_google_drive_credentials, upload_pdf
from app.services.pdf_service import render_generic_report
from app.services.tco_service import (
	calc_break_even,
	calc_monthly_diesel_cost,
	calc_monthly_ev_charging_cost,
	calc_monthly_loan_repayment,
	calc_npv_irr,
	calc_yearly_projection,
)

router = APIRouter()


@router.post("/calculate", response_model=TcoResult)
async def calculate_tco(payload: TcoCalculateRequest, db: AsyncSession = Depends(get_db)):
	diesel = payload.diesel
	ev = payload.ev

	vehicle = await db.scalar(select(BydVehicle).where(BydVehicle.id == ev.vehicle_id))
	if not vehicle:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")

	financing = await db.scalar(
		select(FinancingPartner).where(FinancingPartner.id == ev.financing_partner_id)
	)
	if not financing:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Financing partner not found")

	charger = await db.scalar(select(ChargerSpec).where(ChargerSpec.id == ev.charger_spec_id))
	if not charger:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Charger spec not found")

	tariff = await db.scalar(select(TariffTable).where(TariffTable.is_current.is_(True)))
	if not tariff:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tariff not found")

	discount_rate = ev.discount_rate_pct or 12
	diesel_price_lkr = diesel.diesel_price_lkr
	if diesel_price_lkr is None:
		ref_config = await db.scalar(select(ReferenceDataConfig))
		if not ref_config:
			raise HTTPException(
				status_code=status.HTTP_404_NOT_FOUND,
				detail="Reference data config not found",
			)
		diesel_price_lkr = float(ref_config.diesel_price_lkr)

	monthly_diesel = calc_monthly_diesel_cost(
		fleet_size=diesel.fleet_size,
		daily_distance_km=diesel.daily_distance_km,
		working_days_month=diesel.working_days_month,
		fuel_consumption_l100km=diesel.fuel_consumption_l100km,
		diesel_price_lkr=diesel_price_lkr,
		monthly_maintenance_lkr=diesel.monthly_maintenance_lkr,
		insurance_annual_lkr=diesel.insurance_annual_lkr,
		road_tax_annual_lkr=diesel.road_tax_annual_lkr,
		driver_salary_month_lkr=diesel.driver_salary_month_lkr,
		tyre_annual_lkr=diesel.tyre_annual_lkr,
	)

	# Branch charging/fuel calculations by vehicle category
	vehicle_category = (vehicle.vehicle_category or "BEV").upper()

	if vehicle_category == "BEV":
		monthly_charging = calc_monthly_ev_charging_cost(
			fleet_size=diesel.fleet_size,
			daily_distance_km=diesel.daily_distance_km,
			working_days_month=diesel.working_days_month,
			base_consumption_kwh_km=float(vehicle.base_consumption_kwh_km or 0),
			base_rate_per_kwh=float(tariff.base_rate_per_kwh),
			fuel_adj_surcharge=float(tariff.fuel_adj_surcharge or 0),
			demand_charge_kva=float(tariff.demand_charge_kva or 0),
			fixed_charge_month=float(tariff.fixed_charge_month or 0),
			charger_power_kw=float(charger.power_kw or 0),
		)
		monthly_fuel = 0.0

	elif vehicle_category == "PHEV":
		# Estimate electric share from vehicle electric_range_km if available, else default 50%
		try:
			electric_range_km = float(vehicle.electric_range_km) if vehicle.electric_range_km is not None else None
		except Exception:
			electric_range_km = None
		if electric_range_km and diesel.daily_distance_km > 0:
			electric_share = min(1.0, electric_range_km / float(diesel.daily_distance_km))
		else:
			electric_share = 0.5

		# Charging cost for electric portion
		monthly_charging = calc_monthly_ev_charging_cost(
			fleet_size=diesel.fleet_size,
			daily_distance_km=diesel.daily_distance_km * electric_share,
			working_days_month=diesel.working_days_month,
			base_consumption_kwh_km=float(vehicle.base_consumption_kwh_km or 0),
			base_rate_per_kwh=float(tariff.base_rate_per_kwh),
			fuel_adj_surcharge=float(tariff.fuel_adj_surcharge or 0),
			demand_charge_kva=float(tariff.demand_charge_kva or 0),
			fixed_charge_month=float(tariff.fixed_charge_month or 0),
			charger_power_kw=float(charger.power_kw or 0),
		)
		# Fuel cost for non-electric portion
		fuel_consumption = float(vehicle.fuel_consumption_l_per_100km or diesel.fuel_consumption_l100km)
		diesel_price_lkr = diesel_price_lkr
		monthly_fuel = (
			diesel.fleet_size
			* (diesel.daily_distance_km * (1 - electric_share) / 100.0)
			* fuel_consumption
			* diesel.working_days_month
			* diesel_price_lkr
		)

	else:  # HEV
		monthly_charging = 0.0
		fuel_consumption = float(vehicle.fuel_consumption_l_per_100km or diesel.fuel_consumption_l100km)
		regen_adjustment = 0.95
		monthly_fuel = (
			diesel.fleet_size
			* (diesel.daily_distance_km / 100.0)
			* fuel_consumption
			* diesel.working_days_month
			* diesel_price_lkr
			* regen_adjustment
		)

	base_vehicle_price = float(vehicle.purchase_price_lkr or 0) * diesel.fleet_size
	down_payment = ev.down_payment_lkr
	base_loan_amount = max(base_vehicle_price - down_payment, 0)
	loan_amount = base_loan_amount + base_loan_amount * float(financing.processing_fee_pct or 0) / 100.0
	monthly_repayment = calc_monthly_loan_repayment(
		loan_amount=loan_amount,
		annual_rate_pct=float(financing.annual_rate_pct),
		tenure_months=ev.tenure_months,
	)

	monthly_ev = (
		monthly_charging
		+ monthly_fuel
		+ monthly_repayment
		+ (diesel.fleet_size * float(vehicle.annual_maintenance_lkr or 0) / 12.0)
		+ (diesel.fleet_size * diesel.insurance_annual_lkr / 12.0)
		+ (diesel.fleet_size * diesel.road_tax_annual_lkr / 12.0)
		+ (diesel.fleet_size * diesel.driver_salary_month_lkr)
	)

	projection_years = 10 if ev.projection_years == 10 else 5
	annual_diesel_base = monthly_diesel * 12.0
	annual_ev_charging_base = monthly_charging * 12.0
	annual_ev_maintenance_base = diesel.fleet_size * float(vehicle.annual_maintenance_lkr or 0)
	annual_loan_repayment = monthly_repayment * 12.0
	fixed_costs = (
		diesel.fleet_size * diesel.insurance_annual_lkr
		+ diesel.fleet_size * diesel.road_tax_annual_lkr
		+ diesel.fleet_size * diesel.driver_salary_month_lkr * 12.0
	)

	yearly_rows = calc_yearly_projection(
		annual_diesel_base=annual_diesel_base,
		annual_ev_charging_base=annual_ev_charging_base,
		annual_ev_maintenance_base=annual_ev_maintenance_base,
		annual_loan_repayment=annual_loan_repayment,
		fixed_costs=fixed_costs,
		diesel_escalation_pct=ev.diesel_escalation_pct,
		elec_escalation_pct=ev.elec_escalation_pct,
		years=projection_years,
		loan_years=max(1, int((ev.tenure_months + 11) / 12)),
	)

	monthly_savings = []
	months = projection_years * 12
	for month in range(months):
		year_index = (month // 12) + 1
		diesel_factor = (1 + ev.diesel_escalation_pct / 100.0) ** year_index
		elec_factor = (1 + ev.elec_escalation_pct / 100.0) ** year_index
		diesel_cost = monthly_diesel * diesel_factor
		ev_cost = (
			(monthly_charging * elec_factor)
			+ (diesel.fleet_size * float(vehicle.annual_maintenance_lkr or 0) / 12.0) * elec_factor
			+ (diesel.fleet_size * diesel.insurance_annual_lkr / 12.0)
			+ (diesel.fleet_size * diesel.road_tax_annual_lkr / 12.0)
			+ (diesel.fleet_size * diesel.driver_salary_month_lkr)
		)
		if month < ev.tenure_months:
			ev_cost += monthly_repayment
		monthly_savings.append(diesel_cost - ev_cost)

	break_even = calc_break_even(monthly_savings)
	cash_flows = monthly_savings[:]
	cash_flows[0] -= down_payment
	npv, irr = calc_npv_irr(cash_flows, discount_rate)

	yearly = [
		TcoYearRow(
			year=row["year"],
			diesel_total=row["diesel_total"],
			ev_total=row["ev_total"],
			saving=row["saving"],
		)
		for row in yearly_rows
	]

	return TcoResult(
		break_even_months=break_even,
		npv_lkr=npv,
		irr_pct=irr,
		monthly_savings_lkr=monthly_savings[0] if monthly_savings else 0,
		yearly=yearly,
	)


@router.post("/sessions", response_model=SavedSessionOut)
async def save_session(
	payload: TcoSessionCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	session = SavedSession(
		user_id=current_user.id,
		session_name=payload.session_name,
		module="tco",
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
			SavedSession.module == "tco",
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
			SavedSession.module == "tco",
		)
	)
	if not result:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
	return result


@router.post("/reports", response_model=ReportOut)
async def create_report(
	payload: TcoReportCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	if not has_google_drive_credentials():
		raise HTTPException(
			status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
			detail="Google Drive is not configured. Set GOOGLE_API_TOKEN in backend/.env using the setup JSON.",
		)

	pdf_bytes = render_generic_report(
		title="TCO Engine Report",
		input_snapshot=payload.input_snapshot,
		output_snapshot=payload.output_snapshot,
		data_versions=payload.data_versions,
	)
	file_name = f"tco-report-{current_user.id}-{uuid.uuid4()}.pdf"

	try:
		file_id = upload_pdf(file_name, pdf_bytes)
	except RuntimeError as exc:
		raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

	report = GeneratedReport(
		user_id=current_user.id,
		session_id=payload.session_id,
		report_type="tco",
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
		metadata={"report_type": "tco"},
	)
	await db.commit()
	await db.refresh(report)
	return report
