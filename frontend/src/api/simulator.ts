import { apiRequest } from "./client";
import type { SimulatorResult } from "../types/simulator";

export interface SimulatorRouteRequest {
	route: {
		start_point: string;
		end_point: string;
		route_distance_km: number;
		payload_kg: number;
		passenger_count: number;
		departure_time: string;
		trip_frequency_per_day: number;
		vehicle_id: string;
		elevation_gain_m?: number;
		elevation_loss_m?: number;
	};
	depot: {
		fleet_size: number;
		return_window_start: string;
		return_window_end: string;
		charging_hours_available: number;
		target_soc_pct: number;
		preferred_charger_id: string;
		existing_kva: number;
		actual_return_soc_pct: number;
		working_days_month: number;
		diesel_equivalent_cost_lkr?: number;
	};
}

type SimulatorApiResult = {
	verdict: "FEASIBLE" | "MARGINAL" | "NOT FEASIBLE";
	start_soc_pct: number;
	end_soc_pct: number;
	buffer_pct: number;
	energy_breakdown: Array<{ label: string; value: number }>;
	depot_plan: {
		chargers_needed: number;
		capex_lkr: number;
		upgrade_kva: number;
		monthly_cost_lkr: number;
		payback_months: number;
	};
};

const mapSimulatorResult = (result: SimulatorApiResult): SimulatorResult => ({
	verdict: result.verdict,
	startSocPct: result.start_soc_pct,
	endSocPct: result.end_soc_pct,
	bufferPct: result.buffer_pct,
	energyBreakdown: result.energy_breakdown,
	depotPlan: {
		chargersNeeded: result.depot_plan.chargers_needed,
		capexLkr: result.depot_plan.capex_lkr,
		upgradeKva: result.depot_plan.upgrade_kva,
		monthlyCostLkr: result.depot_plan.monthly_cost_lkr,
		paybackMonths: result.depot_plan.payback_months,
	},
});

export const simulateRoute = async (payload: SimulatorRouteRequest): Promise<SimulatorResult> => {
	const result = await apiRequest<SimulatorApiResult>("/simulator/route", { method: "POST", body: payload });
	return mapSimulatorResult(result);
};

export const simulateDepotPlanner = async (payload: SimulatorRouteRequest): Promise<SimulatorResult> => {
	const result = await apiRequest<SimulatorApiResult>("/simulator/depot-planner", {
		method: "POST",
		body: payload,
	});
	return mapSimulatorResult(result);
};

export const saveSimulatorSession = (
	session_name: string,
	input_snapshot: Record<string, unknown>,
	output_snapshot: Record<string, unknown>,
): Promise<{ id: string }> =>
	apiRequest("/simulator/sessions", {
		method: "POST",
		body: { session_name, input_snapshot, output_snapshot, module: "simulator" },
	});

export const listSimulatorSessions = (): Promise<Array<{ id: string; session_name: string; created_at: string }>> =>
	apiRequest("/simulator/sessions");

export const getSimulatorSession = (session_id: string): Promise<{ id: string; session_name: string; input_snapshot: Record<string, unknown>; output_snapshot: Record<string, unknown> }> =>
	apiRequest(`/simulator/sessions/${session_id}`);


export type SimulatorReportRequest = {
	session_id?: string | null;
	input_snapshot: Record<string, unknown>;
	output_snapshot: Record<string, unknown>;
	data_versions?: Record<string, unknown> | null;
};

export type SimulatorReportResponse = {
	id: string;
	report_type: string | null;
	file_id: string | null;
	generated_at?: string | null;
};

export const generateSimulatorReport = (
	payload: SimulatorReportRequest,
): Promise<SimulatorReportResponse> => apiRequest("/simulator/reports", { method: "POST", body: payload });
