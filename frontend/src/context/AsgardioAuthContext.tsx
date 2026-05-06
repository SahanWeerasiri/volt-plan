import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAsgardeo } from "@asgardeo/react";
import type { User } from "../types/auth";
import { syncUser } from "../api/auth";
import { setTokenAccessor } from "../api/tokenAccessor";
import { useAuthStore } from "../store/authStore";

interface AsgardioAuthContextType {
	login: () => void;
	logout: () => void;
	getToken: () => Promise<string | null>;
	isAuthenticated: boolean;
	isLoading: boolean;
}

const AsgardioAuthContext = createContext<AsgardioAuthContextType | undefined>(undefined);

export function AsgardioAuthProvider({ children }: { children: ReactNode }) {
	const asgardeo = useAsgardeo();
	const setUser = useAuthStore((state) => state.setUser);
	const setAccessToken = useAuthStore((state) => state.setAccessToken);
	const setLoading = useAuthStore((state) => state.setLoading);
	const setError = useAuthStore((state) => state.setError);
	const clearAuthStore = useAuthStore((state) => state.logout);
	const [portalUser, setPortalUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [isFetchingUser, setIsFetchingUser] = useState(false);
	const syncInProgressRef = useRef(false);

	const fetchPortalUser = useCallback(
		async (accessToken: string) => {
			setIsFetchingUser(true);
			setTokenAccessor(() => accessToken);
			try {
				const response = await syncUser({ token: accessToken });
				setPortalUser(response.user);
				setToken(accessToken);
				setUser(response.user);
				setAccessToken(accessToken);
				setError(null);
				return response.user;
			} catch (error) {
				setPortalUser(null);
				setToken(null);
				setTokenAccessor(() => null);
				setError(error instanceof Error ? error.message : "Failed to sync user");
				throw error;
			} finally {
				setIsFetchingUser(false);
			}
		},
		[setAccessToken, setError, setUser]
	);

	useEffect(() => {
		if (asgardeo.isLoading) {
			setLoading(true);
			return;
		}

		if (!asgardeo.isSignedIn) {
			syncInProgressRef.current = false;
			setLoading(false);
			setPortalUser(null);
			setToken(null);
			setTokenAccessor(() => null);
			clearAuthStore();
			return;
		}

		setLoading(true);
		void (async () => {
			try {
				const accessToken = await asgardeo.getAccessToken();
				if (!accessToken) {
					throw new Error("Asgardeo did not return an access token");
				}

				if (!syncInProgressRef.current) {
					syncInProgressRef.current = true;
					await fetchPortalUser(accessToken);
				}
			} catch (error) {
				syncInProgressRef.current = false;
				setPortalUser(null);
				setToken(null);
				setTokenAccessor(() => null);
				setError(error instanceof Error ? error.message : "Authentication failed");
			} finally {
				setLoading(false);
			}
		})();
	}, [asgardeo, clearAuthStore, fetchPortalUser, setError, setLoading]);

	useEffect(() => {
		setTokenAccessor(() => token);
	}, [token]);

	const login = useCallback(() => {
		void asgardeo.signIn();
	}, [asgardeo]);

	const logout = useCallback(() => {
		setPortalUser(null);
		setToken(null);
		syncInProgressRef.current = false;
		setTokenAccessor(() => null);
		clearAuthStore();
		void asgardeo.signOut();
	}, [asgardeo, clearAuthStore]);

	const getToken = useCallback(async () => {
		if (token) return token;
		const accessToken = await asgardeo.getAccessToken();
		if (accessToken) {
			setToken(accessToken);
			setTokenAccessor(() => accessToken);
		}
		return accessToken ?? null;
	}, [asgardeo, token]);

	const value = useMemo<AsgardioAuthContextType>(
		() => ({
			login,
			logout,
			getToken,
			isAuthenticated: !!portalUser,
			isLoading: asgardeo.isLoading || isFetchingUser,
		}),
		[asgardeo.isLoading, getToken, isFetchingUser, login, logout, portalUser]
	);

	return <AsgardioAuthContext.Provider value={value}>{children}</AsgardioAuthContext.Provider>;
}

export function useAsgardioAuth() {
	const context = useContext(AsgardioAuthContext);
	if (!context) {
		throw new Error("useAsgardioAuth must be used within AsgardioAuthProvider");
	}
	return context;
}
