// Zustand: routeInputs, depotInputs, routeResult, depotResult
export {};
import { create } from "zustand";
import { simulateRoute } from "../api/simulator";
import type { SimulatorResult } from "../types/simulator";

type SimulatorState = {
	inputs: Record<string, unknown>;
	results: SimulatorResult | null;
	loading: boolean;
};

type SimulatorActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	runSimulation: () => Promise<void>;
};

export const useSimulatorStore = create<SimulatorState & SimulatorActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	runSimulation: async () => {
		set({ loading: true });
		const results = await simulateRoute();
		set({ results, loading: false });
	},
}));
