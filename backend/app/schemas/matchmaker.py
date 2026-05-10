from uuid import UUID

from pydantic import BaseModel


class MatchmakerRequest(BaseModel):
	use_case: str
	daily_distance_km: float
	payload_kg: float
	passenger_count: int = 0
	cargo_volume_m3: float = 0
	charging_scenario: str
	budget_lkr: float
	priority_ranking: list[str]
	min_match_score: float = 70


class Recommendation(BaseModel):
	id: UUID
	model_name: str
	match_score: int
	range_km: float
	payload_kg: float
	price_lkr: float
	why_fits: str


class MatchmakerResult(BaseModel):
	recommendations: list[Recommendation]


class LeadCreate(BaseModel):
	vehicle_id: UUID | None = None
	source_module: str | None = "matchmaker"
	notes: str | None = None
