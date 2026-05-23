import { create } from "zustand";
import type { User } from "../types/auth";

const getCachedUser = (): User | null => {
	const raw = sessionStorage.getItem("portal_user");
	if (!raw) return null;
	try {
		return JSON.parse(raw) as User;
	} catch {
		sessionStorage.removeItem("portal_user");
		return null;
	}
};

const getCachedToken = (): string | null => sessionStorage.getItem("asgardeo_token");

export interface AuthState {
	user: User | null;
	accessToken: string | null;
	loading: boolean;
	error: string | null;
}

type AuthActions = {
	logout: () => void;
	setUser: (user: User | null) => void;
	setAccessToken: (token: string | null) => void;
	setLoading: (loading: boolean) => void;
	setError: (error: string | null) => void;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
	user: getCachedUser(),
	accessToken: getCachedToken(),
	loading: false,
	error: null,

	logout: () => {
		// Clear sessionStorage token
		sessionStorage.removeItem("asgardeo_token");
		sessionStorage.removeItem("portal_user");
		// Clear legacy localStorage token
		localStorage.removeItem("accessToken");
		
		set({
			user: null,
			accessToken: null,
			loading: false,
			error: null,
		});
	},

	setUser: (user) => set({ user }),
	
	setAccessToken: (token) => set({ accessToken: token }),
	
	setLoading: (loading) => set({ loading }),
	
	setError: (error) => set({ error }),
}));
