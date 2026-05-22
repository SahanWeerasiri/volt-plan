export type BYDVehicle = {
	id: string;
	model_name: string;
	vehicle_type: string | null;
	vehicle_category?: string | null;
	drivetrain_type?: string | null;
	fuel_consumption_l_per_100km?: number | null;
	electric_range_km?: number | null;
	wltp_range_km?: number | null;
	real_world_range_km: number | null;
	battery_capacity_kwh?: number | null;
	payload_kg: number | null;
	passenger_capacity?: number | null;
	cargo_volume_m3?: number | null;
	base_consumption_kwh_km?: number | null;
	purchase_price_lkr: number | null;
	annual_maintenance_lkr?: number | null;
	ideal_use_case?: string | null;
	charging_type?: string | null;
	max_charge_rate_kw?: number | null;
	is_active: boolean;
};

export type TariffTable = {
	id: string;
	tariff_category: string;
	base_rate_per_kwh: number;
	demand_charge_kva: number | null;
	fuel_adj_surcharge: number | null;
	fixed_charge_month: number | null;
	effective_from: string;
	is_current: boolean;
	source_ref?: string | null;
};

export type EmissionFactor = {
	id: string;
	factor_type: string;
	value: number;
	unit: string | null;
	source?: string | null;
	effective_from: string;
	is_current: boolean;
	notes?: string | null;
};

export type FinancingPartner = {
	id: string;
	partner_name: string;
	annual_rate_pct: number;
	min_tenure_months: number | null;
	max_tenure_months: number | null;
	min_down_pct?: number | null;
	processing_fee_pct?: number | null;
	is_active: boolean;
};

export type ChargerSpec = {
	id: string;
	charger_type: string | null;
	power_kw: number | null;
	unit_cost_lkr: number | null;
	civil_works_cost_lkr?: number | null;
	panel_upgrade_cost_lkr?: number | null;
	is_active: boolean;
};

export type RefDataConfig = {
	id?: string;
	diesel_price_lkr: number;
	usd_lkr_rate: number;
	vcm_price_usd_tonne: number;
	updated_at?: string | null;
	updated_by?: string | null;
};

export type Lead = {
	id: string;
	user_id?: string | null;
	vehicle_id?: string | null;
	assigned_rep_id?: string | null;
	source_module?: string | null;
	status?: string | null;
	notes?: string | null;
	created_at?: string | null;
};

export type AdminUser = {
	id: string;
	email: string;
	role: "corporate_client" | "sales_rep" | "admin";
	company_name: string;
	assigned_rep_id?: string | null;
};

export type AuditLog = {
	id: string;
	user_id?: string | null;
	action?: string | null;
	entity_type?: string | null;
	entity_id?: string | null;
	metadata_json?: Record<string, unknown> | null;
	created_at?: string | null;
};

export type AdminSession = {
	id: string;
	module?: string | null;
	session_name?: string | null;
	input_snapshot: Record<string, unknown>;
	output_snapshot?: Record<string, unknown> | null;
	data_versions?: Record<string, unknown> | null;
	created_at?: string | null;
	updated_at?: string | null;
	owner_user_id?: string | null;
	owner_email?: string | null;
	owner_company_name?: string | null;
	owner_role?: string | null;
	is_assigned_client_session?: boolean;
};

export type ReferenceSyncFinding = {
	key: string;
	label: string;
	action: string;
	status: "ok" | "review" | "warning" | "info";
	summary: string;
	details?: Record<string, unknown> | null;
	observed_at?: string | null;
};

export type SimulatorConfig = {
	id?: string;
	payload_factor_pct: number;
	elevation_kwh_per_m: number;
	ac_load_factor_day: number;
	ac_load_factor_night: number;
	urban_factor: number;
	highway_factor: number;
	passenger_factor_pct: number;
	regen_recovery_factor: number;
	min_safe_soc_buffer_pct: number;
	ceb_demand_charge_lkr_per_kva?: number | null;
	panel_upgrade_cost_lkr_per_kva?: number | null;
	calibration_version?: number | null;
	calibration_sample_trips?: number | null;
	calibration_max_error_pct?: number | null;
	calibration_validated_at?: string | null;
	calibration_notes?: string | null;
	updated_at?: string | null;
};

export type EsgConfig = {
	id?: string;
	trees_equivalent_co2_kg: number;
	km_not_driven_co2_kg: number;
	updated_at?: string | null;
};

export type MatchmakerConfig = {
	id?: string;
	min_match_score: number;
	updated_at?: string | null;
};
