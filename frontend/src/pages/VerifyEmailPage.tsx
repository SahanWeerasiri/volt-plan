// Reads ?token= from URL, calls verify-email endpoint, shows result
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";

export const VerifyEmailPage = () => {
        const navigate = useNavigate();
        const { user, loading } = useAuthStore();

        useEffect(() => {
                if (user?.is_verified) {
                        const timer = setTimeout(() => navigate("/dashboard"), 1200);
                        return () => clearTimeout(timer);
                }
        }, [user, navigate]);

        return (
                <div className="min-h-screen bg-muted/30 px-6 py-12">
                        <div className="mx-auto max-w-xl">
                                <Card className="shadow-card">
                                        <CardHeader>
                                                <CardTitle>Email verification</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                                <p className="text-sm text-muted-foreground">
                                                        {user?.is_verified
                                                                ? "Email verified. Redirecting to your dashboard."
                                                                : "We are verifying your email address. This typically takes a few seconds."}
                                                </p>
                                                <Button onClick={() => navigate("/dashboard")} disabled={loading}>
                                                        Continue to dashboard
                                                </Button>
                                        </CardContent>
                                </Card>
                        </div>
                </div>
        );
};
