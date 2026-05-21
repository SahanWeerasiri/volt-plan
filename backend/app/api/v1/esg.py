import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.byd_vehicle import BydVehicle
from app.models.emission_factor import EmissionFactor
from app.models.esg_adjustment_factors import EsgAdjustmentFactors
from app.models.generated_report import GeneratedReport
from app.models.reference_data_config import ReferenceDataConfig
from app.models.saved_session import SavedSession
from app.schemas.common import ReportOut, SavedSessionOut
from app.schemas.esg import EsgCalculateRequest, EsgReportCreate, EsgResult, EsgSessionCreate
from app.services.esg_service import (
	calc_carbon_credit_value,
	calc_co2_savings,
	calc_diesel_emissions,
	calc_ev_emissions,
	calc_km_not_driven,
	calc_trees_equivalent,
)
from app.services.audit_service import log as log_audit
from app.services.pdf_service import render_esg_report
from app.services.google_drive_service import has_google_drive_credentials, upload_pdf

router = APIRouter()


@router.post("/calculate", response_model=EsgResult)
async def calculate_esg(payload: EsgCalculateRequest, db: AsyncSession = Depends(get_db)):
	vehicle = await db.scalar(select(BydVehicle).where(BydVehicle.id == payload.vehicle_id))
	if not vehicle:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")

	diesel_factor = await db.scalar(
		select(EmissionFactor).where(EmissionFactor.factor_type == "diesel_co2e")
	)
	grid_factor = await db.scalar(
		select(EmissionFactor).where(EmissionFactor.factor_type == "grid_intensity")
	)
	if not diesel_factor or not grid_factor:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emission factors not found")

	ref_config = await db.scalar(select(ReferenceDataConfig))
	usd_lkr = float(ref_config.usd_lkr_rate) if ref_config else 0
	vcm_usd = float(ref_config.vcm_price_usd_tonne) if ref_config else 0

	esg_config = await db.scalar(select(EsgAdjustmentFactors))
	if not esg_config:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ESG configuration not found")

	diesel_co2 = calc_diesel_emissions(
		fleet_size=payload.fleet_size,
		daily_km=payload.daily_distance_km,
		fuel_l100=payload.fuel_consumption_l100km,
		working_days=payload.working_days_year,
		factor=float(diesel_factor.value),
	)
	# EV emissions depend on vehicle category (BEV | PHEV | HEV)
	ev_co2 = calc_ev_emissions(
		fleet_size=payload.fleet_size,
		daily_km=payload.daily_distance_km,
		kwh_km=float(vehicle.base_consumption_kwh_km or 0),
		working_days=payload.working_days_year,
		grid_intensity=float(grid_factor.value),
		solar_pct=payload.solar_contribution_pct,
		vehicle_category=(vehicle.vehicle_category or "BEV"),
		fuel_consumption_l100km=float(vehicle.fuel_consumption_l_per_100km or payload.fuel_consumption_l100km),
		electric_range_km=float(vehicle.electric_range_km or 0) if vehicle.electric_range_km is not None else None,
		diesel_factor=float(diesel_factor.value),
	)
	saved = calc_co2_savings(diesel_co2, ev_co2)
	trees = calc_trees_equivalent(saved, float(esg_config.trees_equivalent_co2_kg))
	km_not_driven = calc_km_not_driven(saved, float(esg_config.km_not_driven_co2_kg))
	carbon_value = calc_carbon_credit_value(saved / 1000.0, vcm_usd, usd_lkr)

	return EsgResult(
		diesel_annual_tco2=diesel_co2,
		ev_annual_tco2=ev_co2,
		annual_saved_tco2=saved,
		trees_equivalent=trees,
		km_not_driven=km_not_driven,
		carbon_credit_value_lkr=carbon_value,
	)


@router.post("/reports", response_model=ReportOut)
async def create_report(
	payload: EsgReportCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	if not has_google_drive_credentials():
		raise HTTPException(
			status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
			detail="Google Drive is not configured. Set GOOGLE_API_TOKEN in backend/.env using the setup JSON.",
		)

	report_data = {
		**payload.input_snapshot,
		**payload.output_snapshot,
		"client_name": payload.input_snapshot.get("client_name")
		or payload.input_snapshot.get("company_name")
		or "Client",
		"legal_disclaimer": (
			"This report contains estimates based on user inputs and published reference data. "
			"It does not constitute financial, legal, or regulatory advice."
		),
	}
	if not payload.data_versions:
		emission_factors = await db.execute(select(EmissionFactor))
		ref_config = await db.scalar(select(ReferenceDataConfig))
		payload.data_versions = {
			"emission_factors": [
				{
					"id": str(factor.id),
					"factor_type": factor.factor_type,
					"value": float(factor.value),
					"effective_from": str(factor.effective_from),
				}
				for factor in emission_factors.scalars().all()
			],
			"reference_data_config": (
				{
					"id": str(ref_config.id),
					"updated_at": str(ref_config.updated_at),
				}
				if ref_config
				else None
			),
		}
	pdf_bytes = render_esg_report(report_data)
	file_name = f"esg-report-{current_user.id}-{uuid.uuid4()}.pdf"
	try:
		file_id = upload_pdf(file_name, pdf_bytes)
	except RuntimeError as exc:
		raise HTTPException(
			status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
			detail=str(exc),
		) from exc
	report = GeneratedReport(
		user_id=current_user.id,
		session_id=payload.session_id,
		report_type="esg",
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
		metadata={"report_type": "esg"},
	)
	await db.commit()
	await db.refresh(report)
	return report


@router.get("/reports", response_model=list[ReportOut])
async def list_reports(
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	result = await db.execute(
		select(GeneratedReport).where(GeneratedReport.user_id == current_user.id)
	)
	return result.scalars().all()


@router.post("/sessions", response_model=SavedSessionOut)
async def save_session(
	payload: EsgSessionCreate,
	db: AsyncSession = Depends(get_db),
	current_user=Depends(get_current_user),
):
	session = SavedSession(
		user_id=current_user.id,
		session_name=payload.session_name,
		module="esg",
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
			SavedSession.module == "esg",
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
			SavedSession.module == "esg",
		)
	)
	if not result:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
	return result
