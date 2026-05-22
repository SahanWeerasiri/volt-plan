import { apiRequest } from "./client";
import type { DashboardSnapshot, ReportRecord, SavedSession } from "../types/common";

type RawDashboardSession = {
	id: string;
	module?: string | null;
	session_name?: string | null;
	input_snapshot?: Record<string, unknown>;
	output_snapshot?: Record<string, unknown> | null;
	data_versions?: Record<string, unknown> | null;
	created_at?: string | null;
	updated_at?: string | null;
	owner_user_id?: string | null;
	owner_email?: string | null;
	owner_company_name?: string | null;
	owner_role?: string | null;
	is_assigned_client_session?: boolean;
};

type RawDashboardReport = {
	id: string;
	report_type?: string | null;
	created_at?: string | null;
	generated_at?: string | null;
	file_id?: string | null;
	client_name?: string | null;
};

type RawDashboardKpi = {
	key: string;
	label: string;
	target: number;
	actual: number;
	unit?: string | null;
	display_value: string;
	progress_pct: number;
	status: string;
	needs_review: boolean;
};

type RawDashboardSnapshot = {
	kpis: RawDashboardKpi[];
	sessions: RawDashboardSession[];
	reports: RawDashboardReport[];
	som_capacity?: {
		sales_rep_count: number;
		accounts_per_rep: number;
		som_ceiling_accounts: number;
		hiring_signal: boolean;
		note: string;
	} | null;
	needs_strategic_review?: boolean;
	review_summary?: string | null;
};

const normalizeSession = (session: RawDashboardSession): SavedSession => ({
	id: session.id,
	module: (session.module as SavedSession["module"]) || "tco",
	sessionName: session.session_name || "Untitled",
	summary: "",
	createdAt: new Date(session.created_at ?? new Date().toISOString()),
	updatedAt: new Date(session.updated_at ?? session.created_at ?? new Date().toISOString()),
	ownerUserId: session.owner_user_id ?? null,
	ownerEmail: session.owner_email ?? null,
	ownerCompanyName: session.owner_company_name ?? null,
	ownerRole: (session.owner_role as SavedSession["ownerRole"]) ?? null,
	isAssignedClientSession: Boolean(session.is_assigned_client_session),
});

const normalizeReport = (report: RawDashboardReport): ReportRecord => ({
	id: report.id,
	reportType: report.report_type ?? "",
	createdAt: new Date(report.created_at ?? report.generated_at ?? new Date().toISOString()),
	fileId: report.file_id ?? null,
	clientName: report.client_name ?? null,
});

export const getDashboard = async (): Promise<DashboardSnapshot> => {
	const snapshot = await apiRequest<RawDashboardSnapshot>("/dashboard/overview");
	return {
		kpis: snapshot.kpis.map((kpi) => ({
			key: kpi.key,
			label: kpi.label,
			target: kpi.target,
			actual: kpi.actual,
			unit: kpi.unit ?? null,
			displayValue: kpi.display_value,
			progressPct: kpi.progress_pct,
			status: kpi.status,
			needsReview: kpi.needs_review,
		})),
		sessions: snapshot.sessions.map(normalizeSession),
		reports: snapshot.reports.map(normalizeReport),
		somCapacity: snapshot.som_capacity
			? {
				salesRepCount: snapshot.som_capacity.sales_rep_count,
				accountsPerRep: snapshot.som_capacity.accounts_per_rep,
				somCeilingAccounts: snapshot.som_capacity.som_ceiling_accounts,
				hiringSignal: snapshot.som_capacity.hiring_signal,
				note: snapshot.som_capacity.note,
			}
			: null,
		needsStrategicReview: Boolean(snapshot.needs_strategic_review),
		reviewSummary: snapshot.review_summary ?? null,
	};
};
