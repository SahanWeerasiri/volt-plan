// Zustand: dieselInputs, evConfig, results, savedSessionId
export {};
import { create } from "zustand";
import { calculateTco } from "../api/tco";
import {
	getReferenceConfig,
	listReferenceChargerSpecs,
	listReferenceFinancingPartners,
	listReferenceVehicles,
} from "../api/reference";
import type { TcoResult } from "../types/tco";

type TcoState = {
	inputs: Record<string, unknown>;
	results: TcoResult | null;
	loading: boolean;
};

type TcoActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	setResults: (results: TcoResult | null) => void;
	runCalculation: () => Promise<void>;
};

export const useTcoStore = create<TcoState & TcoActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	setResults: (results) => set({ results }),
	runCalculation: async () => {
		set({ loading: true });
		try {
			const inputs = useTcoStore.getState().inputs;
			const [vehicles, partners, chargers, refConfig] = await Promise.all([
				listReferenceVehicles(),
				listReferenceFinancingPartners(),
				listReferenceChargerSpecs(),
				getReferenceConfig(),
			]);

			const vehicleId = String(inputs.vehicle_id ?? vehicles[0]?.id ?? "");
			const financingPartnerId = String(inputs.financing_partner_id ?? partners[0]?.id ?? "");
			const chargerSpecId = String(inputs.charger_spec_id ?? chargers[0]?.id ?? "");

			if (!vehicleId || !financingPartnerId || !chargerSpecId) {
				set({ loading: false });
				return;
			}

			const results = await calculateTco({
				diesel: {
					fleet_size: Number(inputs.fleet_size ?? 10),
					daily_distance_km: Number(inputs.daily_distance_km ?? 80),
					working_days_month: Number(inputs.working_days_month ?? 26),
					fuel_consumption_l100km: Number(inputs.fuel_consumption_l100km ?? 14),
					monthly_maintenance_lkr: Number(inputs.monthly_maintenance_lkr ?? 25000),
					insurance_annual_lkr: Number(inputs.insurance_annual_lkr ?? 180000),
					road_tax_annual_lkr: Number(inputs.road_tax_annual_lkr ?? 60000),
					driver_salary_month_lkr: Number(inputs.driver_salary_month_lkr ?? 85000),
					tyre_annual_lkr: Number(inputs.tyre_annual_lkr ?? 100000),
					// @ts-expect-error
		diesel_price_lkr: refConfig?.diesel_price_lkr,
				},
				ev: {
					vehicle_id: vehicleId,
					down_payment_lkr: Number(inputs.down_payment_lkr ?? 5000000),
					tenure_months: Number(inputs.tenure_months ?? 60),
					financing_partner_id: financingPartnerId,
					charger_spec_id: chargerSpecId,
				},
			});
			set({ results, loading: false });
		} catch {
			set({ loading: false });
		}
	},
}));
