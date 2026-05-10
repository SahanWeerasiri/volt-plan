from uuid import UUID

from pydantic import BaseModel


class EsgCalculateRequest(BaseModel):
	fleet_size: int
	daily_distance_km: float
	working_days_year: int = 312
	fuel_consumption_l100km: float
	vehicle_id: UUID
	solar_contribution_pct: float = 0


class EsgResult(BaseModel):
	diesel_annual_tco2: float
	ev_annual_tco2: float
	annual_saved_tco2: float
	trees_equivalent: float
	km_not_driven: float
	carbon_credit_value_lkr: float


class EsgReportCreate(BaseModel):
	session_id: UUID | None = None
	input_snapshot: dict
	output_snapshot: dict
	data_versions: dict | None = None


class EsgSessionCreate(BaseModel):
	session_name: str
	input_snapshot: dict
	output_snapshot: dict | None = None
	data_versions: dict | None = None
