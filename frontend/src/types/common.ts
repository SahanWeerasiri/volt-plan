export type ApiResponse<T> = {
	data: T;
	message?: string;
};

export type PaginatedResponse<T> = {
	data: T[];
	total: number;
	page: number;
	pageSize: number;
};

export type SelectOption = {
	label: string;
	value: string;
	description?: string;
};

export type DateRange = {
	from: Date;
	to: Date;
};

export type SavedSession = {
	id: string;
	module: "tco" | "simulator" | "esg" | "matchmaker";
	sessionName: string;
	summary: string;
	createdAt: Date;
	updatedAt: Date;
	ownerUserId?: string | null;
	ownerEmail?: string | null;
	ownerCompanyName?: string | null;
	ownerRole?: "corporate_client" | "sales_rep" | "admin" | null;
	isAssignedClientSession?: boolean;
};

export type ReportRecord = {
	id: string;
	reportType: string;
	createdAt: Date;
	fileId: string | null;
	clientName: string | null;
};

export type DashboardKpi = {
	key: string;
	label: string;
	target: number;
	actual: number;
	unit?: string | null;
	displayValue: string;
	progressPct: number;
	status: "on_track" | "watch" | "review" | string;
	needsReview: boolean;
};

export type DashboardSnapshot = {
	kpis: DashboardKpi[];
	sessions: SavedSession[];
	reports: ReportRecord[];
	somCapacity: {
		salesRepCount: number;
		accountsPerRep: number;
		somCeilingAccounts: number;
		hiringSignal: boolean;
		note: string;
	} | null;
	needsStrategicReview: boolean;
	reviewSummary: string | null;
};

export type SalesRepLead = {
	id: string;
	vehicleId?: string | null;
	vehicleModelName?: string | null;
	clientUserId?: string | null;
	clientCompanyName?: string | null;
	clientContactName?: string | null;
	clientEmail?: string | null;
	sourceModule?: string | null;
	status?: string | null;
	notes?: string | null;
	createdAt?: string | null;
};
