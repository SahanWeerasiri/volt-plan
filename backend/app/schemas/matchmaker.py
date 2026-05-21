from datetime import datetime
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
	vehicle_category: str | None = None
	why_fits: str


class MatchmakerResult(BaseModel):
	recommendations: list[Recommendation]


class LeadCreate(BaseModel):
	vehicle_id: UUID | None = None
	source_module: str | None = "matchmaker"
	notes: str | None = None


class SalesRepLeadOut(BaseModel):
	id: UUID
	vehicle_id: UUID | None = None
	vehicle_model_name: str | None = None
	client_user_id: UUID | None = None
	client_company_name: str | None = None
	client_contact_name: str | None = None
	client_email: str | None = None
	source_module: str | None = None
	status: str | None = None
	notes: str | None = None
	created_at: datetime | None = None


class SalesRepLeadUpdate(BaseModel):
	status: str | None = None
	notes: str | None = None
