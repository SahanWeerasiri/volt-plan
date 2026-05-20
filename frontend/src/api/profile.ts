import { apiRequest } from "./client";
import type { User } from "../types/auth";

export type UpdateProfilePayload = {
    company_name?: string;
    sector?: string;
    contact_name?: string;
    phone?: string;
};

export const getMyProfile = (): Promise<User> => apiRequest<User>("/auth/me");

export const updateMyProfile = (payload: UpdateProfilePayload): Promise<User> =>
    apiRequest<User>("/auth/me", { method: "PATCH", body: payload });