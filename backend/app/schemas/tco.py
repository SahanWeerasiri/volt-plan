from uuid import UUID

from pydantic import BaseModel


class DieselFleetInput(BaseModel):
	fleet_size: int
	vehicle_type: str | None = None
	daily_distance_km: float
	working_days_month: int = 26
	fuel_consumption_l100km: float
	diesel_price_lkr: float | None = None
	monthly_maintenance_lkr: float
	insurance_annual_lkr: float
	road_tax_annual_lkr: float
	driver_salary_month_lkr: float
	tyre_annual_lkr: float
	vehicle_age_years: int | None = None
	residual_loan_balance_lkr: float | None = None


class EvFleetInput(BaseModel):
	vehicle_id: UUID
	down_payment_lkr: float
	tenure_months: int
	financing_partner_id: UUID
	charger_spec_id: UUID
	diesel_escalation_pct: float = 8
	elec_escalation_pct: float = 5
	projection_years: int = 5
	discount_rate_pct: float = 12


class TcoCalculateRequest(BaseModel):
	diesel: DieselFleetInput
	ev: EvFleetInput


class TcoYearRow(BaseModel):
	year: int
	diesel_total: float
	ev_total: float
	saving: float


class TcoResult(BaseModel):
	break_even_months: int
	npv_lkr: float
	irr_pct: float
	monthly_savings_lkr: float
	yearly: list[TcoYearRow]


class TcoSessionCreate(BaseModel):
	session_name: str | None = None
	input_snapshot: dict
	output_snapshot: dict
	data_versions: dict | None = None


class TcoReportCreate(BaseModel):
	session_id: UUID | None = None
	input_snapshot: dict
	output_snapshot: dict
	data_versions: dict | None = None
