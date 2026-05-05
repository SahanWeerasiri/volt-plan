import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { loginSchema } from "../utils/validators";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/label";
import { Alert, AlertDescription } from "../components/ui/alert";

type LoginFormValues = {
	email: string;
	password: string;
};

export const LandingPage = () => {
	const navigate = useNavigate();
	const { login, user, loading, error } = useAuthStore();
	const form = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "client@acme.lk", password: "password123" },
	});

	useEffect(() => {
		if (user) {
			navigate("/dashboard");
		}
	}, [user, navigate]);

	const onSubmit = form.handleSubmit(async (values) => {
		await login(values);
	});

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
						<CardTitle>Sign in</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{error ? (
							<Alert variant="destructive">
								<AlertDescription>{error}</AlertDescription>
							</Alert>
						) : null}
						<form className="space-y-4" onSubmit={onSubmit}>
							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<Input id="email" type="email" {...form.register("email")} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="password">Password</Label>
								<Input id="password" type="password" {...form.register("password")} />
							</div>
							<Button className="w-full" type="submit" disabled={loading}>
								{loading ? "Signing in..." : "Sign in"}
							</Button>
						</form>
						<div className="text-sm text-muted-foreground">
							Need access?{" "}
							<Link className="font-medium text-primary" to="/register">
								Request an account
							</Link>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
