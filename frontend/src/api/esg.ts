import { apiRequest } from "./client";
import type { EsgResult } from "../types/esg";

export interface EsgRequest {
	vehicle_id: string;
	annual_distance_km: number;
	trip_frequency_per_day: number;
	payload_kg: number;
	passenger_count: number;
	diesel_baseline_l_year: number;
	solar_discount_factor?: number;
}

export const calculateEsg = (payload: EsgRequest): Promise<EsgResult> =>
	apiRequest("/esg/calculate", { method: "POST", body: payload });

export const generateEsgReport = (payload: EsgRequest): Promise<{ report_id: string; s3_key: string }> =>
	apiRequest("/esg/generate-report", { method: "POST", body: payload });

export const saveEsgSession = (
	session_name: string,
	input_snapshot: Record<string, unknown>,
	output_snapshot: Record<string, unknown>,
): Promise<{ id: string }> =>
	apiRequest("/esg/sessions", {
		method: "POST",
		body: { session_name, input_snapshot, output_snapshot, module: "esg" },
	});

export const listEsgSessions = (): Promise<Array<{ id: string; session_name: string; created_at: string }>> =>
	apiRequest("/esg/sessions");
