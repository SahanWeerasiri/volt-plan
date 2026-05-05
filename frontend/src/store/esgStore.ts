// Zustand: inputs, emissionsResult, reportUrl
export {};
import { create } from "zustand";
import { calculateEsg } from "../api/esg";
import type { EsgResult } from "../types/esg";

type EsgState = {
	inputs: Record<string, unknown>;
	results: EsgResult | null;
	loading: boolean;
};

type EsgActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	runCalculation: () => Promise<void>;
};

export const useEsgStore = create<EsgState & EsgActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	runCalculation: async () => {
		set({ loading: true });
		const results = await calculateEsg();
		set({ results, loading: false });
	},
}));
