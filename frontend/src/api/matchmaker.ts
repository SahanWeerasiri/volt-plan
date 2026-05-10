import { apiRequest } from "./client";
import type { MatchmakerResult } from "../types/matchmaker";

export interface MatchmakerRequest {
	use_case: string;
	daily_distance_km: number;
	payload_kg: number;
	passenger_count: number;
	cargo_volume_m3: number;
	charging_scenario: string;
	budget_lkr: number;
	priority_ranking: string[];
}

type MatchmakerApiResult = {
	recommendations: Array<{
		id: string;
		model_name: string;
		match_score: number;
		range_km: number;
		payload_kg: number;
		price_lkr: number;
		why_fits: string;
	}>;
};

export interface LeadCreatePayload {
	vehicle_id: string;
	source_module: string;
	notes?: string;
}

export const matchVehicles = async (payload: MatchmakerRequest): Promise<MatchmakerResult> => {
	const result = await apiRequest<MatchmakerApiResult>("/matchmaker/recommend", {
		method: "POST",
		body: payload,
	});
	return {
		recommendations: result.recommendations.map((vehicle) => ({
			id: vehicle.id,
			modelName: vehicle.model_name,
			matchScore: vehicle.match_score,
			rangeKm: vehicle.range_km,
			payloadKg: vehicle.payload_kg,
			priceLkr: vehicle.price_lkr,
			whyFits: vehicle.why_fits,
		})),
	};
};

export const createLead = (payload: LeadCreatePayload): Promise<{ id: string; status: string }> =>
	apiRequest("/matchmaker/leads", { method: "POST", body: payload });

export const listLeads = (): Promise<Array<{ id: string; vehicle_id: string; status: string; created_at: string }>> =>
	apiRequest("/matchmaker/leads");
