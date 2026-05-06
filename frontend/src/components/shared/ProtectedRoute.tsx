import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import type { Role } from "../../types/auth";

type ProtectedRouteProps = {
	requiredRole?: Role;
};

export const ProtectedRoute = ({ requiredRole }: ProtectedRouteProps) => {
	const { user, accessToken } = useAuthStore();

	// Check for valid Asgardio token in sessionStorage
	const token = sessionStorage.getItem("asgardio_token") || accessToken;

	if (!user || !token) {
		return <Navigate to="/" replace />;
	}

	if (requiredRole && user.role !== requiredRole) {
		return <Navigate to="/dashboard" replace />;
	}

	return <Outlet />;
};
