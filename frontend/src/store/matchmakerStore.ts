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
		const results = await matchVehicles();
		set({ results, loading: false });
	},
}));
// Zustand: inputs, recommendations
export {};
