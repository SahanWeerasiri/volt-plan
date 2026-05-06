import { apiRequest } from "./client";
import type { MatchmakerResult } from "../types/matchmaker";

export interface MatchmakerRequest {
	annual_distance_km: number;
	trip_frequency_per_day: number;
	payload_kg: number;
	passenger_count: number;
	priority_ranking: string[];
	min_match_score: number;
}

export interface LeadCreatePayload {
	vehicle_id: string;
	source_module: string;
	notes?: string;
}

export const matchVehicles = (payload: MatchmakerRequest): Promise<MatchmakerResult> =>
	apiRequest("/matchmaker/recommend", { method: "POST", body: payload });

export const createLead = (payload: LeadCreatePayload): Promise<{ id: string; status: string }> =>
	apiRequest("/matchmaker/leads", { method: "POST", body: payload });

export const listLeads = (): Promise<Array<{ id: string; vehicle_id: string; status: string; created_at: string }>> =>
	apiRequest("/matchmaker/leads");
