import { create } from "zustand";
import { listEmissions, listTariffs, listVehicles, getRefConfig } from "../api/admin";
import type { BYDVehicle, EmissionFactor, TariffTable, RefDataConfig } from "../types/admin";

type RefDataState = {
	tariffs: TariffTable[];
	emissionFactors: EmissionFactor[];
	vehicleDB: BYDVehicle[];
	refConfig: RefDataConfig | null;
	lastFetchedAt: number | null;
	loading: boolean;
};

type RefDataActions = {
	fetchRefData: () => Promise<void>;
	isStale: () => boolean;
};

const STALE_AFTER_MS = 1000 * 60 * 60 * 24;

export const useRefDataStore = create<RefDataState & RefDataActions>((set, get) => ({
	tariffs: [],
	emissionFactors: [],
	vehicleDB: [],
	refConfig: null,
	lastFetchedAt: null,
	loading: false,
	fetchRefData: async () => {
		set({ loading: true });
		const [tariffs, emissions, vehicles, refConfig] = await Promise.all([
			listTariffs(),
			listEmissions(),
			listVehicles(),
			getRefConfig(),
		]);
		set({
			tariffs,
			emissionFactors: emissions,
			vehicleDB: vehicles,
			refConfig,
			lastFetchedAt: Date.now(),
			loading: false,
		});
	},
	isStale: () => {
		const lastFetchedAt = get().lastFetchedAt;
		return !lastFetchedAt || Date.now() - lastFetchedAt > STALE_AFTER_MS;
	},
}));
