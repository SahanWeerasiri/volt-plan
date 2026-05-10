// Zustand: matchmaker inputs, recommendations
import { create } from "zustand";
import { matchVehicles } from "../api/matchmaker";
import type { MatchmakerResult } from "../types/matchmaker";

type MatchmakerState = {
	inputs: Record<string, unknown>;
	results: MatchmakerResult | null;
	loading: boolean;
};

type MatchmakerActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	runMatch: () => Promise<void>;
};

export const useMatchmakerStore = create<MatchmakerState & MatchmakerActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	runMatch: async () => {
		set({ loading: true });
		try {
			const inputs = useMatchmakerStore.getState().inputs;
			const results = await matchVehicles({
				use_case: String(inputs.use_case ?? "mixed"),
				daily_distance_km: Number(inputs.daily_distance_km ?? 120),
				payload_kg: Number(inputs.payload_kg ?? 1000),
				passenger_count: Number(inputs.passenger_count ?? 0),
				cargo_volume_m3: Number(inputs.cargo_volume_m3 ?? 8),
				charging_scenario: String(inputs.charging_scenario ?? "both"),
				budget_lkr: Number(inputs.budget_lkr ?? 25000000),
				priority_ranking: Array.isArray(inputs.priority_ranking)
					? (inputs.priority_ranking as string[])
					: ["range", "payload", "cost", "charging"],
			});
			set({ results, loading: false });
		} catch {
			set({ loading: false });
		}
	},
}));
// Zustand: inputs, recommendations
export {};
