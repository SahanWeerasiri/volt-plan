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

export type DashboardSnapshot = {
	kpis: { label: string; value: string | number }[];
	sessions: SavedSession[];
	reports: ReportRecord[];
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
