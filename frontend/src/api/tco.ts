import { apiRequest } from "./client";
import type { TcoResult } from "../types/tco";

export interface TcoRequest {
	diesel: {
		fleet_size: number;
		daily_distance_km: number;
		working_days_month: number;
		fuel_consumption_l100km: number;
		monthly_maintenance_lkr: number;
		insurance_annual_lkr: number;
		road_tax_annual_lkr: number;
		driver_salary_month_lkr: number;
		tyre_annual_lkr: number;
	};
	ev: {
		vehicle_id: string;
		down_payment_lkr: number;
		tenure_months: number;
		financing_partner_id: string;
		charger_spec_id: string;
	};
}

type TcoApiResult = {
	break_even_months: number;
	npv_lkr: number;
	irr_pct: number;
	monthly_savings_lkr: number;
	yearly: Array<{
		year: number;
		diesel_total: number;
		ev_total: number;
		saving: number;
	}>;
};

export const calculateTco = async (payload: TcoRequest): Promise<TcoResult> => {
	const result = await apiRequest<TcoApiResult>("/tco/calculate", { method: "POST", body: payload });
	return {
		breakEvenMonths: result.break_even_months,
		npvLkr: result.npv_lkr,
		irrPct: result.irr_pct,
		monthlySavingsLkr: result.monthly_savings_lkr,
		yearly: result.yearly.map((row) => ({
			year: row.year,
			dieselTotal: row.diesel_total,
			evTotal: row.ev_total,
			saving: row.saving,
		})),
	};
};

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

export const getTcoSession = (session_id: string): Promise<{ id: string; session_name: string; input_snapshot: Record<string, unknown>; output_snapshot: Record<string, unknown> }> =>
	apiRequest(`/tco/sessions/${session_id}`);


export type TcoReportRequest = {
	session_id?: string | null;
	input_snapshot: Record<string, unknown>;
	output_snapshot: Record<string, unknown>;
	data_versions?: Record<string, unknown> | null;
};

export type TcoReportResponse = {
	id: string;
	report_type: string | null;
	file_id: string | null;
	generated_at?: string | null;
};

export const generateTcoReport = (payload: TcoReportRequest): Promise<TcoReportResponse> =>
	apiRequest("/tco/reports", { method: "POST", body: payload });

