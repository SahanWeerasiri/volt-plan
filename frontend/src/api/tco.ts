import { apiRequest } from "./client";
import type { TcoResult } from "../types/tco";

export interface TcoRequest {
	vehicle_id: string;
	route_distance_km: number;
	annual_distance_km: number;
	trip_frequency_per_day: number;
	payload_kg: number;
	passenger_count: number;
	starting_soc_pct: number;
	target_depot_soc_pct: number;
	existing_diesel_consumption_l_km: number;
	diesel_cost_per_liter: number;
	financing_option_id?: string;
	solar_discount_factor?: number;
}

export const calculateTco = (payload: TcoRequest): Promise<TcoResult> =>
	apiRequest("/tco/calculate", { method: "POST", body: payload });

export const saveTcoSession = (
	session_name: string,
	input_snapshot: Record<string, unknown>,
	output_snapshot: Record<string, unknown>,
): Promise<{ id: string }> =>
	apiRequest("/tco/sessions", {
		method: "POST",
		body: { session_name, input_snapshot, output_snapshot, module: "tco" },
	});

export const listTcoSessions = (): Promise<Array<{ id: string; session_name: string; created_at: string }>> =>
	apiRequest("/tco/sessions");

