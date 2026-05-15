import { apiRequest } from "./client";
import type { ReportRecord } from "../types/common";

type RawReportRecord = {
	id: string;
	reportType?: string;
	report_type?: string;
	createdAt?: string;
	generated_at?: string;
	fileId?: string | null;
	file_id?: string | null;
	clientName?: string | null;
	client_name?: string | null;
};

const normalizeReport = (report: RawReportRecord): ReportRecord => ({
	id: report.id,
	reportType: report.reportType ?? report.report_type ?? "",
	createdAt: new Date(report.createdAt ?? report.generated_at ?? new Date().toISOString()),
	fileId: report.fileId ?? report.file_id ?? null,
	clientName: report.clientName ?? report.client_name ?? null,
});

export const listReports = async (): Promise<ReportRecord[]> => {
	const reports = await apiRequest<RawReportRecord[]>("/reports");
	return reports.map(normalizeReport);
};

export const getReportDownloadUrl = (report_id: string): Promise<{ download_url: string }> =>
	apiRequest(`/reports/${report_id}/url`);

export const downloadReport = async (report_id: string): Promise<void> => {
	const { download_url } = await getReportDownloadUrl(report_id);
	window.location.href = download_url;
};
