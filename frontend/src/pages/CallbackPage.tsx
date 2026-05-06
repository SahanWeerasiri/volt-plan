import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAsgardioAuth } from "../context/AsgardioAuthContext";

export const CallbackPage = () => {
	const navigate = useNavigate();
	const setLoading = useAuthStore((state) => state.setLoading);
	const setError = useAuthStore((state) => state.setError);
	const { isAuthenticated, isLoading } = useAsgardioAuth();

	useEffect(() => {
		setLoading(isLoading);

		if (isAuthenticated) {
			navigate("/dashboard", { replace: true });
			return;
		}

		const timer = window.setTimeout(() => {
			if (!isAuthenticated && !isLoading) {
				setError("Authentication failed");
				navigate("/", { replace: true });
			}
		}, 1500);

		return () => window.clearTimeout(timer);
	}, [isAuthenticated, isLoading, navigate, setError, setLoading]);

	return (
		<div className="flex items-center justify-center min-h-screen bg-gray-100">
			<div className="bg-white p-8 rounded-lg shadow">
				{isLoading ? (
					<div className="flex flex-col items-center gap-4">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
						<p className="text-gray-600">Completing sign-in with Asgardeo...</p>
					</div>
				) : (
					<div className="text-center">
						<p className="text-red-600">
							Authentication failed. Redirecting to login...
						</p>
					</div>
				)}
			</div>
		</div>
	);
};
