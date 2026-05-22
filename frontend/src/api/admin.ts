import { apiRequest } from "./client";
import type {
	AuditLog,
	BYDVehicle,
	ChargerSpec,
	AdminSession,
	ReferenceSyncFinding,
	EsgConfig,
	EmissionFactor,
	FinancingPartner,
	AdminUser,
	Lead,
	MatchmakerConfig,
	RefDataConfig,
	SimulatorConfig,
	TariffTable,
} from "../types/admin";

export const listVehicles = (): Promise<BYDVehicle[]> => apiRequest("/admin/vehicles");
export const createVehicle = (payload: Partial<BYDVehicle>): Promise<BYDVehicle> =>
	apiRequest("/admin/vehicles", { method: "POST", body: payload });
export const updateVehicle = (id: string, payload: Partial<BYDVehicle>): Promise<BYDVehicle> =>
	apiRequest(`/admin/vehicles/${id}`, { method: "PUT", body: payload });
export const deleteVehicle = (id: string): Promise<{ status: string }> =>
	apiRequest(`/admin/vehicles/${id}`, { method: "DELETE" });

export const listTariffs = (): Promise<TariffTable[]> => apiRequest("/admin/tariffs");
export const createTariff = (payload: Partial<TariffTable>): Promise<TariffTable> =>
	apiRequest("/admin/tariffs", { method: "POST", body: payload });
export const updateTariff = (id: string, payload: Partial<TariffTable>): Promise<TariffTable> =>
	apiRequest(`/admin/tariffs/${id}`, { method: "PUT", body: payload });
export const deleteTariff = (id: string): Promise<{ status: string }> =>
	apiRequest(`/admin/tariffs/${id}`, { method: "DELETE" });

export const listEmissions = (): Promise<EmissionFactor[]> => apiRequest("/admin/emission-factors");
export const createEmission = (payload: Partial<EmissionFactor>): Promise<EmissionFactor> =>
	apiRequest("/admin/emission-factors", { method: "POST", body: payload });
export const updateEmission = (id: string, payload: Partial<EmissionFactor>): Promise<EmissionFactor> =>
	apiRequest(`/admin/emission-factors/${id}`, { method: "PUT", body: payload });
export const deleteEmission = (id: string): Promise<{ status: string }> =>
	apiRequest(`/admin/emission-factors/${id}`, { method: "DELETE" });

export const listFinancing = (): Promise<FinancingPartner[]> => apiRequest("/admin/financing-partners");
export const createFinancing = (payload: Partial<FinancingPartner>): Promise<FinancingPartner> =>
	apiRequest("/admin/financing-partners", { method: "POST", body: payload });
export const updateFinancing = (id: string, payload: Partial<FinancingPartner>): Promise<FinancingPartner> =>
	apiRequest(`/admin/financing-partners/${id}`, { method: "PUT", body: payload });
export const deleteFinancing = (id: string): Promise<{ status: string }> =>
	apiRequest(`/admin/financing-partners/${id}`, { method: "DELETE" });

export const listChargers = (): Promise<ChargerSpec[]> => apiRequest("/admin/charger-specs");
export const createCharger = (payload: Partial<ChargerSpec>): Promise<ChargerSpec> =>
	apiRequest("/admin/charger-specs", { method: "POST", body: payload });
export const updateCharger = (id: string, payload: Partial<ChargerSpec>): Promise<ChargerSpec> =>
	apiRequest(`/admin/charger-specs/${id}`, { method: "PUT", body: payload });
export const deleteCharger = (id: string): Promise<{ status: string }> =>
	apiRequest(`/admin/charger-specs/${id}`, { method: "DELETE" });

export const getRefConfig = (): Promise<RefDataConfig> => apiRequest("/admin/ref-config");
export const updateRefConfig = (payload: Partial<RefDataConfig>): Promise<RefDataConfig> =>
	apiRequest("/admin/ref-config", { method: "PUT", body: payload });

export const getSimulatorConfig = (): Promise<SimulatorConfig> => apiRequest("/admin/simulator-config");
export const updateSimulatorConfig = (payload: Partial<SimulatorConfig>): Promise<SimulatorConfig> =>
	apiRequest("/admin/simulator-config", { method: "PUT", body: payload });

export const getEsgConfig = (): Promise<EsgConfig | null> => apiRequest("/admin/esg-config");
export const updateEsgConfig = (payload: Partial<EsgConfig>): Promise<EsgConfig> =>
	apiRequest("/admin/esg-config", { method: "PUT", body: payload });

export const getMatchmakerConfig = (): Promise<MatchmakerConfig | null> => apiRequest("/admin/matchmaker-config");
export const updateMatchmakerConfig = (payload: Partial<MatchmakerConfig>): Promise<MatchmakerConfig> =>
	apiRequest("/admin/matchmaker-config", { method: "PUT", body: payload });

export const listLeads = (): Promise<Lead[]> => apiRequest("/admin/leads");
export const listAdminUsers = (): Promise<AdminUser[]> => apiRequest("/admin/users");
export const listAdminSessions = (): Promise<AdminSession[]> => apiRequest("/admin/sessions");
export const reassignLead = (leadId: string, assignedRepId: string | null): Promise<Lead> =>
	apiRequest(`/admin/leads/${leadId}/assign-rep`, {
		method: "PATCH",
		body: { assigned_rep_id: assignedRepId },
	});
export const listAuditLogs = (): Promise<AuditLog[]> => apiRequest("/admin/audit-logs");
export const accessAdminSession = (sessionId: string, reason: string): Promise<AdminSession> =>
	apiRequest(`/admin/sessions/${sessionId}/access`, {
		method: "POST",
		body: { reason },
	});
export const listReferenceSyncFindings = (): Promise<ReferenceSyncFinding | null> => apiRequest("/admin/reference-sync-findings");

export type DataProcessingRegister = {
	id: string;
	data_category: string;
	legal_basis: string;
	retention_days?: number | null;
	processors?: string | null;
	created_at?: string | null;
	updated_at?: string | null;
}

export type DataSubjectRequest = {
	id: string;
	user_id: string;
	request_type: string;
	status: string;
	requested_at?: string | null;
	processed_at?: string | null;
	processed_by?: string | null;
	notes?: string | null;
	drive_queue_status?: string | null;
	drive_file_name?: string | null;
	drive_file_id?: string | null;
	drive_download_url?: string | null;
	drive_uploaded_at?: string | null;
	link_expires_at?: string | null;
	downloaded_at?: string | null;
	drive_deleted_at?: string | null;
}

export const listDataProcessingRegister = (): Promise<DataProcessingRegister[]> => apiRequest("/admin/data-processing-register");
export const createDataProcessingRegister = (payload: Partial<DataProcessingRegister>): Promise<DataProcessingRegister> => apiRequest("/admin/data-processing-register", { method: "POST", body: payload });
export const updateDataProcessingRegister = (id: string, payload: Partial<DataProcessingRegister>): Promise<DataProcessingRegister> => apiRequest(`/admin/data-processing-register/${id}`, { method: "PUT", body: payload });

export const listDataRequests = (): Promise<DataSubjectRequest[]> => apiRequest("/admin/data-requests");
export const processDataRequest = (id: string, action: string): Promise<DataSubjectRequest> => apiRequest(`/admin/data-requests/${id}/process?action=${encodeURIComponent(action)}`, { method: "POST" });
