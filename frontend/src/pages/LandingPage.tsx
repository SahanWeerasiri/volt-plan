import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAsgardioAuth } from "../context/AsgardioAuthContext";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Alert, AlertDescription } from "../components/ui/alert";

export const LandingPage = () => {
	const navigate = useNavigate();
	const { user, loading, error } = useAuthStore();
	const { login } = useAsgardioAuth();

	useEffect(() => {
		if (user) {
			navigate("/dashboard");
		}
	}, [user, navigate]);

	return (
		<div className="min-h-screen bg-muted/30 px-6 py-12">
			<div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
				<div className="space-y-6">
					<div className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs uppercase text-muted-foreground">
						Internal platform • SRS v1.0 aligned
					</div>
					<h1 className="text-4xl font-semibold text-foreground">
						JKH Volt-Plan B2B Suite
					</h1>
					<p className="text-base text-muted-foreground">
						Plan, simulate, and validate fleet electrification with confidence. The
						Volt-Plan Suite unifies TCO analysis, operational feasibility, ESG impact,
						and BYD vehicle matching in a single workspace.
					</p>
					<div className="grid gap-4 sm:grid-cols-2">
						{[
							"TCO Engine with break-even insights",
							"Route feasibility with SoC safeguards",
							"ESG reporting with SDG alignment",
							"Fleet matchmaker + lead routing",
						].map((item) => (
							<div key={item} className="rounded-lg border bg-card p-4 shadow-soft">
								<p className="text-sm font-medium text-foreground">{item}</p>
							</div>
						))}
					</div>
				</div>

				<Card className="shadow-card">
					<CardHeader>
						<CardTitle>Welcome to Volt-Plan</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{error ? (
							<Alert variant="destructive">
								<AlertDescription>{error}</AlertDescription>
							</Alert>
						) : null}

						<div className="space-y-3">
							<Button 
								className="w-full" 
								onClick={login}
								disabled={loading}
							>
								{loading ? "Signing in..." : "Sign In with Asgardio"}
							</Button>

							<div className="relative">
								<div className="absolute inset-0 flex items-center">
									<div className="w-full border-t border-muted"></div>
								</div>
								<div className="relative flex justify-center text-xs uppercase">
									<span className="bg-card px-2 text-muted-foreground">Or</span>
								</div>
							</div>

							<Button 
								className="w-full" 
								variant="outline"
								onClick={login}
								disabled={loading}
							>
								Create Account
							</Button>
						</div>

						<p className="text-xs text-center text-muted-foreground">
							By signing in, you agree to our Terms of Service and Privacy Policy
						</p>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
