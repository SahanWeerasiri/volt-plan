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
};

export type ReportRecord = {
	id: string;
	reportType: "esg" | "tco_summary";
	createdAt: Date;
	downloadUrl: string;
	clientName: string;
};

export type DashboardSnapshot = {
	kpis: { label: string; value: string | number }[];
	sessions: SavedSession[];
	reports: ReportRecord[];
};
