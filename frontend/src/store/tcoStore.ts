// Zustand: dieselInputs, evConfig, results, savedSessionId
export {};
import { create } from "zustand";
import { calculateTco } from "../api/tco";
import type { TcoResult } from "../types/tco";

type TcoState = {
	inputs: Record<string, unknown>;
	results: TcoResult | null;
	loading: boolean;
};

type TcoActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	runCalculation: () => Promise<void>;
};

export const useTcoStore = create<TcoState & TcoActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	runCalculation: async () => {
		set({ loading: true });
		const results = await calculateTco();
		set({ results, loading: false });
	},
}));
