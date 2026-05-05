import { create } from "zustand";
import type { AuthState, LoginPayload, RegisterPayload, User } from "../types/auth";
import { login as loginApi, register as registerApi, verifyEmail } from "../api/auth";

type AuthActions = {
	login: (payload: LoginPayload) => Promise<void>;
	register: (payload: RegisterPayload) => Promise<void>;
	verify: () => Promise<void>;
	logout: () => void;
	setUser: (user: User | null) => void;
};

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
	user: null,
	accessToken: null,
	loading: false,
	error: null,
	login: async (payload) => {
		set({ loading: true, error: null });
		try {
			const response = await loginApi(payload);
			localStorage.setItem("accessToken", response.accessToken);
			set({ user: response.user, accessToken: response.accessToken, loading: false });
		} catch (error) {
			set({ error: (error as Error).message, loading: false });
		}
	},
	register: async (payload) => {
		set({ loading: true, error: null });
		try {
			const response = await registerApi(payload);
			localStorage.setItem("accessToken", response.accessToken);
			set({ user: response.user, accessToken: response.accessToken, loading: false });
		} catch (error) {
			set({ error: (error as Error).message, loading: false });
		}
	},
	verify: async () => {
		set({ loading: true, error: null });
		try {
			await verifyEmail();
			set((state) =>
				state.user ? { user: { ...state.user, isVerified: true }, loading: false } : { loading: false }
			);
		} catch (error) {
			set({ error: (error as Error).message, loading: false });
		}
	},
	logout: () => {
		localStorage.removeItem("accessToken");
		set({ user: null, accessToken: null, loading: false, error: null });
	},
	setUser: (user) => set({ user }),
}));
