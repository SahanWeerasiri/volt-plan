from __future__ import annotations

from dataclasses import dataclass


@dataclass
class VehicleScore:
	vehicle_id: str
	model_name: str
	match_score: float
	range_score: float
	payload_score: float
	budget_score: float
	charging_score: float
	use_case_score: float


def build_priority_weights(ranking: list[str]) -> dict[str, float]:
	weights = {"range": 0.0, "payload": 0.0, "cost": 0.0, "charging": 0.0}
	base = [0.4, 0.3, 0.2, 0.1]
	for idx, key in enumerate(ranking[:4]):
		if key in weights:
			weights[key] = base[idx]
	total = sum(weights.values()) or 1.0
	return {k: v / total for k, v in weights.items()}


def use_case_alignment(use_case: str, vehicle_type: str | None) -> float:
	if not vehicle_type:
		return 0.0
	mapping = {
		"last-mile": {"van", "pickup"},
		"long-haul": {"truck"},
		"passenger": {"bus"},
		"mixed": {"van", "pickup", "truck", "bus"},
	}
	if use_case not in mapping:
		return 50.0
	return 100.0 if vehicle_type in mapping[use_case] else 50.0


def score_vehicle(vehicle, user_inputs: dict, priority_weights: dict) -> VehicleScore:
	daily_distance = user_inputs["daily_distance_km"]
	required_payload = user_inputs["payload_kg"]
	budget = user_inputs["budget_lkr"]
	charging_scenario = user_inputs["charging_scenario"]
	use_case = user_inputs["use_case"]

	range_score = min(100.0, (float(vehicle.real_world_range_km or 0) / max(daily_distance, 1)) * 1.2 * 100)
	payload_score = (
		min(100.0, (float(vehicle.payload_kg or 0) / required_payload) * 100)
		if required_payload
		else 0
	)
	budget_base = max(budget, 1)
	budget_score = 100.0 - max(
		0.0, ((float(vehicle.purchase_price_lkr or 0) - budget_base) / budget_base) * 100
	)

	if charging_scenario == "depot" and vehicle.charging_type in {"AC", "both"}:
		charging_score = 100.0
	elif charging_scenario == "en-route" and vehicle.charging_type in {"DC", "both"}:
		charging_score = 100.0
	elif charging_scenario == "both" and vehicle.charging_type == "both":
		charging_score = 100.0
	else:
		charging_score = 50.0

	use_case_score = use_case_alignment(use_case, vehicle.vehicle_type)

	match_score = (
		0.30 * use_case_score
		+ 0.70
		* (
			priority_weights["range"] * range_score
			+ priority_weights["payload"] * payload_score
			+ priority_weights["cost"] * budget_score
			+ priority_weights["charging"] * charging_score
		)
	)

	return VehicleScore(
		vehicle_id=str(vehicle.id),
		model_name=vehicle.model_name,
		match_score=match_score,
		range_score=range_score,
		payload_score=payload_score,
		budget_score=budget_score,
		charging_score=charging_score,
		use_case_score=use_case_score,
	)


def rank_vehicles(vehicles: list, user_inputs: dict, priority_weights: dict, min_threshold: float) -> list[VehicleScore]:
	scored = [score_vehicle(vehicle, user_inputs, priority_weights) for vehicle in vehicles]
	filtered = [item for item in scored if item.match_score >= min_threshold]
	return sorted(filtered, key=lambda item: item.match_score, reverse=True)


def generate_why_text(vehicle, scores: VehicleScore, user_inputs: dict) -> str:
	reasons = []
	if scores.range_score >= 90:
		reasons.append(
			f"Range of {float(vehicle.real_world_range_km or 0):.0f} km covers your {user_inputs['daily_distance_km']:.0f} km daily need."
		)
	if scores.payload_score >= 90:
		reasons.append(
			f"Payload capacity of {float(vehicle.payload_kg or 0):.0f} kg matches your requirement."
		)
	if scores.budget_score >= 85:
		reasons.append("Purchase price aligns with your budget.")
	if scores.use_case_score == 100:
		reasons.append("Specifically designed for your use case.")
	return " ".join(reasons) or "Balanced match across range, payload, and charging needs."
