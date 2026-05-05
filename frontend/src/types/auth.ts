export type Role = "corporate_client" | "sales_rep" | "admin";

export type User = {
	id: string;
	email: string;
	companyName: string;
	sector: string;
	contactName: string;
	phone: string;
	role: Role;
	isVerified: boolean;
	assignedRepId: string | null;
};

export type LoginPayload = {
	email: string;
	password: string;
};

export type RegisterPayload = {
	email: string;
	password: string;
	companyName: string;
	sector: string;
	contactName: string;
	phone: string;
};

export type AuthResponse = {
	accessToken: string;
	refreshToken: string;
	expiresAt: string;
	user: User;
};

export type AuthState = {
	user: User | null;
	accessToken: string | null;
	loading: boolean;
	error: string | null;
};
