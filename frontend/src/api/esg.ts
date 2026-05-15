import { apiRequest } from "./client";
import type { EsgResult } from "../types/esg";

export interface EsgRequest {
	fleet_size: number;
	daily_distance_km: number;
	working_days_year: number;
	fuel_consumption_l100km: number;
	vehicle_id: string;
	solar_contribution_pct?: number;
}

type EsgApiResult = {
	diesel_annual_tco2: number;
	ev_annual_tco2: number;
	annual_saved_tco2: number;
	trees_equivalent: number;
	km_not_driven: number;
	carbon_credit_value_lkr: number;
};

export const calculateEsg = async (payload: EsgRequest): Promise<EsgResult> => {
	const result = await apiRequest<EsgApiResult>("/esg/calculate", { method: "POST", body: payload });
	return {
		dieselAnnualTco2: result.diesel_annual_tco2,
		evAnnualTco2: result.ev_annual_tco2,
		annualSavedTco2: result.annual_saved_tco2,
		treesEquivalent: result.trees_equivalent,
		kmNotDriven: result.km_not_driven,
		carbonCreditValueLkr: result.carbon_credit_value_lkr,
		reportUrl: "",
	};
};

export type EsgReportRequest = {
	session_id?: string | null;
	input_snapshot: Record<string, unknown>;
	output_snapshot: Record<string, unknown>;
	data_versions?: Record<string, unknown> | null;
};

export type EsgReportResponse = {
	id: string;
	report_type: string | null;
	file_id: string | null;
	generated_at?: string | null;
};

export const generateEsgReport = (payload: EsgReportRequest): Promise<EsgReportResponse> =>
	apiRequest("/esg/reports", { method: "POST", body: payload });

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

export const getEsgSession = (session_id: string): Promise<{ id: string; session_name: string; input_snapshot: Record<string, unknown>; output_snapshot: Record<string, unknown> }> =>
	apiRequest(`/esg/sessions/${session_id}`);
