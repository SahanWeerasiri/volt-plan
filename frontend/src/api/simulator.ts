import { apiRequest } from "./client";
import type { SimulatorResult } from "../types/simulator";

export interface SimulatorRouteRequest {
	vehicle_id: string;
	route_distance_km: number;
	elevation_gain_m: number;
	elevation_loss_m: number;
	payload_kg: number;
	passenger_count: number;
	trip_frequency_per_day: number;
	departure_time: string;
	fleet_size: number;
	target_soc_pct: number;
	actual_return_soc_pct: number;
	preferred_charger_id: string;
	charging_hours_available: number;
	existing_kva: number;
	working_days_month: number;
	diesel_equivalent_cost_lkr: number;
}

export const simulateRoute = (payload: SimulatorRouteRequest): Promise<SimulatorResult> =>
	apiRequest("/simulator/route", { method: "POST", body: payload });

export const simulateDepotPlanner = (payload: SimulatorRouteRequest): Promise<SimulatorResult> =>
	apiRequest("/simulator/depot-planner", { method: "POST", body: payload });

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
