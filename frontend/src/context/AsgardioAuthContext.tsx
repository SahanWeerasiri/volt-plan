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
	const [portalUser, setPortalUser] = useState<User | null>(() => {
		const cached = sessionStorage.getItem("portal_user");
		if (!cached) return null;
		try {
			return JSON.parse(cached) as User;
		} catch {
			return null;
		}
	});
	const [token, setToken] = useState<string | null>(() => sessionStorage.getItem("asgardeo_token"));
	const [isFetchingUser, setIsFetchingUser] = useState(false);
	const syncInProgressRef = useRef(false);


	useEffect(() => {
		const cachedToken = sessionStorage.getItem("asgardeo_token");
		if (cachedToken) {
			setTokenAccessor(() => cachedToken);
		}
	}, []);


	const fetchPortalUser = useCallback(
		async (accessToken: string) => {
			setIsFetchingUser(true);
			setTokenAccessor(() => accessToken);
			try {
				const response = await syncUser({ token: accessToken });
				setPortalUser(response.user);
				setToken(accessToken);
				sessionStorage.setItem("portal_user", JSON.stringify(response.user));
				sessionStorage.setItem("asgardeo_token", accessToken);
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
		// SDK still booting — only set loading if we don't have a cached session
		if (!asgardeo.isInitialized || asgardeo.isLoading) {
			if (!portalUser || !token) {
				setLoading(true);
			}
			return;
		}

		// SDK is ready and user is NOT signed in — clear everything
		if (!asgardeo.isSignedIn) {
			syncInProgressRef.current = false;
			setLoading(false);
			if (portalUser || token) {
				setPortalUser(null);
				setToken(null);
				setTokenAccessor(() => null);
				clearAuthStore();
			}
			return;
		}

		// SDK says user IS signed in — sync with backend
		if (syncInProgressRef.current) return;

		// Only block the UI with a loading state if we don't have a cached session
		const hasCache = portalUser && token;
		if (!hasCache) {
			setLoading(true);
		}

		void (async () => {
			try {
				const accessToken = await asgardeo.getAccessToken();
				if (!accessToken) {
					throw new Error("Asgardeo did not return an access token");
				}

				syncInProgressRef.current = true;
				await fetchPortalUser(accessToken);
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
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [asgardeo.isInitialized, asgardeo.isLoading, asgardeo.isSignedIn]);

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
		sessionStorage.removeItem("portal_user");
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
			isLoading: (!portalUser || !token) && (!asgardeo.isInitialized || asgardeo.isLoading || isFetchingUser),
		}),
		[asgardeo.isInitialized, asgardeo.isLoading, getToken, isFetchingUser, login, logout, portalUser, token]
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
