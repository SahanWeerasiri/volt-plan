// Registration form: email, password, company, sector, contact
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { registerSchema } from "../utils/validators";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/label";
import { Alert, AlertDescription } from "../components/ui/alert";

type RegisterFormValues = {
	email: string;
	password: string;
	companyName: string;
	sector: string;
	contactName: string;
	phone: string;
};

export const RegisterPage = () => {
	const navigate = useNavigate();
	const { register, user, loading, error } = useAuthStore();
	const form = useForm<RegisterFormValues>({
		resolver: zodResolver(registerSchema),
	});

	useEffect(() => {
		if (user) {
			navigate("/verify-email");
		}
	}, [user, navigate]);

	const onSubmit = form.handleSubmit(async (values) => {
		await register(values);
	});

	return (
		<div className="min-h-screen bg-muted/30 px-6 py-12">
			<div className="mx-auto max-w-3xl">
				<Card className="shadow-card">
					<CardHeader>
						<CardTitle>Create a Volt-Plan account</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{error ? (
							<Alert variant="destructive">
								<AlertDescription>{error}</AlertDescription>
							</Alert>
						) : null}
						<form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
							<div className="space-y-2">
								<Label htmlFor="companyName">Company name</Label>
								<Input id="companyName" {...form.register("companyName")} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="sector">Sector</Label>
								<Input id="sector" {...form.register("sector")} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="contactName">Contact name</Label>
								<Input id="contactName" {...form.register("contactName")} />
							</div>
							<div className="space-y-2">
								<Label htmlFor="phone">Phone</Label>
								<Input id="phone" {...form.register("phone")} />
							</div>
							<div className="space-y-2 md:col-span-2">
								<Label htmlFor="email">Work email</Label>
								<Input id="email" type="email" {...form.register("email")} />
							</div>
							<div className="space-y-2 md:col-span-2">
								<Label htmlFor="password">Password</Label>
								<Input id="password" type="password" {...form.register("password")} />
							</div>
							<Button className="md:col-span-2" type="submit" disabled={loading}>
								{loading ? "Creating account..." : "Create account"}
							</Button>
						</form>
						<div className="text-sm text-muted-foreground">
							Already have access?{" "}
							<Link className="font-medium text-primary" to="/">
								Sign in
							</Link>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
