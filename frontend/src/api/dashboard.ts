import { apiRequest } from "./client";
import type { DashboardSnapshot, SavedSession, ReportRecord } from "../types/common";

export const getDashboard = (): Promise<DashboardSnapshot> => {
	// Dashboard can aggregate data from multiple endpoints or be a dedicated endpoint
	// For now, return a snapshot structure based on available modules
	return Promise.resolve({
		total_reports: 0,
		recent_sessions: [],
		reference_data_updated_at: new Date().toISOString(),
	});
};

export const listSessions = async (): Promise<SavedSession[]> => {
	try {
		// List sessions from all modules (simulator, tco, esg)
		const [simulatorSessions, tcoSessions, esgSessions] = await Promise.all([
			apiRequest<SavedSession[]>("/simulator/sessions").catch(() => []),
			apiRequest<SavedSession[]>("/tco/sessions").catch(() => []),
			apiRequest<SavedSession[]>("/esg/sessions").catch(() => []),
		]);
		return [...simulatorSessions, ...tcoSessions, ...esgSessions];
	} catch (error) {
		console.error("Failed to fetch sessions:", error);
		return [];
	}
};

export const listReports = (): Promise<ReportRecord[]> =>
	apiRequest<ReportRecord[]>("/reports").catch(() => []);
