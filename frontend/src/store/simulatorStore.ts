// Zustand: routeInputs, depotInputs, routeResult, depotResult
export {};
import { create } from "zustand";
import { simulateRoute } from "../api/simulator";
import { listReferenceChargerSpecs, listReferenceVehicles } from "../api/reference";
import type { SimulatorResult } from "../types/simulator";

type SimulatorState = {
	inputs: Record<string, unknown>;
	results: SimulatorResult | null;
	loading: boolean;
};

type SimulatorActions = {
	setInputs: (inputs: Record<string, unknown>) => void;
	setResults: (results: SimulatorResult | null) => void;
	runSimulation: () => Promise<void>;
};

export const useSimulatorStore = create<SimulatorState & SimulatorActions>((set) => ({
	inputs: {},
	results: null,
	loading: false,
	setInputs: (inputs) => set({ inputs }),
	setResults: (results) => set({ results }),
	runSimulation: async () => {
		set({ loading: true });
		try {
			const inputs = useSimulatorStore.getState().inputs;
			const [vehicles, chargers] = await Promise.all([
				listReferenceVehicles(),
				listReferenceChargerSpecs(),
			]);

			const vehicleId = String(inputs.vehicle_id ?? vehicles[0]?.id ?? "");
			const chargerId = String(inputs.preferred_charger_id ?? chargers[0]?.id ?? "");
			if (!vehicleId || !chargerId) {
				set({ loading: false });
				return;
			}

			const results = await simulateRoute({
				route: {
					start_point: String(inputs.start_point ?? "Colombo"),
					end_point: String(inputs.end_point ?? "Kandy"),
					route_distance_km: Number(inputs.route_distance_km ?? 120),
					payload_kg: Number(inputs.payload_kg ?? 1000),
					passenger_count: Number(inputs.passenger_count ?? 0),
					departure_time: String(inputs.departure_time ?? "08:00"),
					trip_frequency_per_day: Number(inputs.trip_frequency_per_day ?? 1),
					vehicle_id: vehicleId,
					elevation_gain_m: Number(inputs.elevation_gain_m ?? 100),
					elevation_loss_m: Number(inputs.elevation_loss_m ?? 80),
				},
				depot: {
					fleet_size: Number(inputs.fleet_size ?? 10),
					return_window_start: String(inputs.return_window_start ?? "18:00"),
					return_window_end: String(inputs.return_window_end ?? "22:00"),
					charging_hours_available: Number(inputs.charging_hours_available ?? 8),
					target_soc_pct: Number(inputs.target_soc_pct ?? 90),
					preferred_charger_id: chargerId,
					existing_kva: Number(inputs.existing_kva ?? 100),
					actual_return_soc_pct: Number(inputs.actual_return_soc_pct ?? 30),
					working_days_month: Number(inputs.working_days_month ?? 26),
					diesel_equivalent_cost_lkr: Number(inputs.diesel_equivalent_cost_lkr ?? 500000),
				},
			});
			set({ results, loading: false });
		} catch {
			set({ loading: false });
		}
	},
}));
