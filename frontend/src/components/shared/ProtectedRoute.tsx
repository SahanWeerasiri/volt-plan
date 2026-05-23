import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import type { Role } from "../../types/auth";

type ProtectedRouteProps = {
	requiredRole?: Role;
};

export const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
	const { user, accessToken, loading } = useAuthStore();

	const token = sessionStorage.getItem("asgardeo_token") || accessToken;
	const cachedUser = sessionStorage.getItem("portal_user");
	const hasSession = Boolean(token || cachedUser || user);

	// Still loading — render nothing (no redirect, no content)
	if (loading) {
		return null;
	}

	if (!hasSession) {
		return <Navigate to="/" replace />;
	}

	if (requiredRole && user?.role && user.role !== requiredRole) {
		return <Navigate to="/dashboard" replace />;
	}

	return <Outlet />;
};
