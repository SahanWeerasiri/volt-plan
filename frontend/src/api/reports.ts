import { apiRequest } from "./client";
import type { ReportRecord } from "../types/common";

export const listReports = (): Promise<ReportRecord[]> => apiRequest("/reports");

export const getReportDownloadUrl = (report_id: string): Promise<{ download_url: string }> =>
	apiRequest(`/reports/${report_id}/url`);

export const downloadReport = async (report_id: string): Promise<void> => {
	const { download_url } = await getReportDownloadUrl(report_id);
	window.location.href = download_url;
};
