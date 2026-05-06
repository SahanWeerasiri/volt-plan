import { getToken } from "./tokenAccessor";

const defaultBaseUrl = "http://localhost:8000/api/v1";

const getBaseUrl = () => (import.meta.env.VITE_API_BASE_URL as string) || defaultBaseUrl;

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

export const apiRequest = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		...(options.headers as Record<string, string> | undefined),
	};

	// Include Asgardio token in all authenticated requests
	const token = getToken();
	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	const response = await fetch(`${getBaseUrl()}${path}`, {
		...options,
		headers,
		body: options.body ? JSON.stringify(options.body) : undefined,
	});

	if (!response.ok) {
		// Handle 401 - token might be expired
		if (response.status === 401) {
			// Clear token and redirect to login
			sessionStorage.removeItem("asgardeo_token");
			window.location.href = "/";
		}

		const message = await response.text();
		throw new Error(message || "Request failed");
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return (await response.json()) as T;
};
