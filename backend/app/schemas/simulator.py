from uuid import UUID

from pydantic import BaseModel


class RouteInput(BaseModel):
	start_point: str
	end_point: str
	route_distance_km: float
	number_of_stops: int = 0
	stop_duration_min: float = 0
	payload_kg: float
	passenger_count: int = 0
	departure_time: str
	trip_frequency_per_day: int = 1
	vehicle_id: UUID
	elevation_gain_m: float | None = None
	elevation_loss_m: float | None = None


class DepotPlannerInput(BaseModel):
	fleet_size: int
	number_of_shifts: int = 1
	return_window_start: str
	return_window_end: str
	charging_hours_available: float
	target_soc_pct: float = 90
	preferred_charger_id: UUID
	existing_kva: float = 0
	actual_return_soc_pct: float = 20
	working_days_month: int = 26
	diesel_equivalent_cost_lkr: float | None = None


class SimulatorRequest(BaseModel):
	route: RouteInput
	depot: DepotPlannerInput


class EnergyBreakdown(BaseModel):
	label: str
	value: float


class DepotPlan(BaseModel):
	chargers_needed: int
	capex_lkr: float
	upgrade_kva: float
	monthly_cost_lkr: float
	payback_months: int


class SimulatorResult(BaseModel):
	verdict: str
	explanation: str
	start_soc_pct: float
	end_soc_pct: float
	buffer_pct: float
	energy_breakdown: list[EnergyBreakdown]
	depot_plan: DepotPlan


class SimulatorSessionCreate(BaseModel):
	session_name: str | None = None
	input_snapshot: dict
	output_snapshot: dict
	data_versions: dict | None = None


class SimulatorReportCreate(BaseModel):
	session_id: UUID | None = None
	input_snapshot: dict
	output_snapshot: dict
	data_versions: dict | None = None
