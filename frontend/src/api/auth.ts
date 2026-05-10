import { apiRequest } from "./client";
import type { User } from "../types/auth";

export interface SyncUserPayload {
	token: string;
	company_name?: string;
	sector?: string;
	contact_name?: string;
	phone?: string;
}

export interface AuthResponse {
	access_token: string;
	user: User;
	message: string;
}

export interface VerifyTokenResponse {
	valid: boolean;
	user_id?: string;
	email?: string;
	role?: string;
	aud?: string;
	exp?: number;
	message?: string;
}

export interface LogoutResponse {
	message: string;
}

export interface GoogleDriveStatusResponse {
	connected: boolean;
}

/**
 * Sync user with backend after Asgardio OAuth callback
 */
export const syncUser = (payload: SyncUserPayload): Promise<AuthResponse> =>
	apiRequest<AuthResponse>("/auth/sync-user", { method: "POST", body: payload });

/**
 * Verify Asgardio token validity
 */
export const verifyToken = (token: string): Promise<VerifyTokenResponse> =>
	apiRequest<VerifyTokenResponse>("/auth/verify-token", {
		method: "POST",
		body: { token },
	});

/**
 * Logout from backend (frontend should also clear session)
 */
export const logout = (): Promise<LogoutResponse> =>
	apiRequest<LogoutResponse>("/auth/logout", { method: "POST" });

export const getGoogleDriveStatus = (): Promise<GoogleDriveStatusResponse> =>
	apiRequest<GoogleDriveStatusResponse>("/auth/google-drive/status");
