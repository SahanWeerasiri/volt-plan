import { apiRequest } from "./client";
import type { AuthResponse, LoginPayload, RegisterPayload } from "../types/auth";

export const login = (payload: LoginPayload): Promise<AuthResponse> =>
	apiRequest<AuthResponse>("/auth/login", { method: "POST", body: payload });

export const register = (payload: RegisterPayload): Promise<AuthResponse> =>
	apiRequest<AuthResponse>("/auth/register", { method: "POST", body: payload });

export const verifyEmail = (email?: string): Promise<{ verified: boolean }> =>
	apiRequest<{ verified: boolean }>(`/auth/verify-email${email ? `?email=${encodeURIComponent(email)}` : ""}`);

export const logout = async (): Promise<void> => Promise.resolve();
