// Zustand: inputs, emissionsResult, reportUrl
export {};
import { create } from "zustand";
import { calculateEsg } from "../api/esg";
import { listReferenceVehicles } from "../api/reference";
import type { EsgResult } from "../types/esg";

type EsgState = {
	inputs: Record<string, unknown>;
	results: EsgResult | null;
	loading: boolean;
};

type EsgActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	setResults: (results: EsgResult | null) => void;
	runCalculation: () => Promise<void>;
};

export const useEsgStore = create<EsgState & EsgActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	setResults: (results) => set({ results }),
	runCalculation: async () => {
		set({ loading: true });
		try {
			const inputs = useEsgStore.getState().inputs;
			const vehicles = await listReferenceVehicles();
			const vehicleId = String(inputs.vehicle_id ?? vehicles[0]?.id ?? "");
			if (!vehicleId) {
				set({ loading: false });
				return;
			}

			const results = await calculateEsg({
				fleet_size: Number(inputs.fleet_size ?? 10),
				daily_distance_km: Number(inputs.daily_distance_km ?? 80),
				working_days_year: Number(inputs.working_days_year ?? 312),
				fuel_consumption_l100km: Number(inputs.fuel_consumption_l100km ?? 14),
				vehicle_id: vehicleId,
				solar_contribution_pct: Number(inputs.solar_contribution_pct ?? 0),
			});
			set({ results, loading: false });
		} catch {
			set({ loading: false });
		}
	},
}));
