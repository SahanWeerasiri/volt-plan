import { apiRequest } from "./client";
import type { BYDVehicle, ChargerSpec, FinancingPartner, RefDataConfig } from "../types/admin";

export const listReferenceVehicles = (): Promise<BYDVehicle[]> => apiRequest("/reference/vehicles");

export const listReferenceFinancingPartners = (): Promise<FinancingPartner[]> =>
	apiRequest("/reference/financing-partners");

export const listReferenceChargerSpecs = (): Promise<ChargerSpec[]> => apiRequest("/reference/charger-specs");

export const getReferenceConfig = (): Promise<RefDataConfig | null> => apiRequest("/reference/config");
