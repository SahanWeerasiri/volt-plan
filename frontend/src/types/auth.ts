export type Role = "corporate_client" | "sales_rep" | "admin";

export type User = {
	id: string;
	email: string;
	company_name: string;
	sector?: string;
	contact_name?: string;
	phone?: string;
	role: Role;
	is_verified: boolean;
	assigned_rep_id?: string | null;
	created_at?: string;
	updated_at?: string;
};

export type AuthState = {
	user: User | null;
	accessToken: string | null;
	loading: boolean;
	error: string | null;
};
