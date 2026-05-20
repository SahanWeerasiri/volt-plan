import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "../components/layout/PageHeader";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/label";
import { getMyProfile, updateMyProfile } from "../api/profile";
import { useAuthStore } from "../store/authStore";

const profileSchema = z.object({
    company_name: z.string().min(1, "Company name is required").max(255),
    sector: z.string().max(100).optional().or(z.literal("")),
    contact_name: z.string().max(255).optional().or(z.literal("")),
    phone: z.string().max(50).optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const ProfilePage = () => {
    const { user, setUser } = useAuthStore();
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            company_name: user?.company_name ?? "",
            sector: user?.sector ?? "",
            contact_name: user?.contact_name ?? "",
            phone: user?.phone ?? "",
        },
    });

    useEffect(() => {
        let isMounted = true;

        const syncProfile = async () => {
            try {
                const latestProfile = await getMyProfile();
                if (!isMounted) {
                    return;
                }

                setUser(latestProfile);
                form.reset({
                    company_name: latestProfile.company_name ?? "",
                    sector: latestProfile.sector ?? "",
                    contact_name: latestProfile.contact_name ?? "",
                    phone: latestProfile.phone ?? "",
                });
                setLoadError(null);
            } catch (error) {
                if (isMounted) {
                    setLoadError(error instanceof Error ? error.message : "Failed to load profile");
                }
            }
        };

        void syncProfile();

        return () => {
            isMounted = false;
        };
    }, [form, setUser]);

    const onSubmit = form.handleSubmit(async (values) => {
        setSaving(true);
        setSuccessMessage(null);
        try {
            const updatedProfile = await updateMyProfile({
                company_name: values.company_name.trim(),
                sector: values.sector?.trim() || undefined,
                contact_name: values.contact_name?.trim() || undefined,
                phone: values.phone?.trim() || undefined,
            });
            setUser(updatedProfile);
            form.reset({
                company_name: updatedProfile.company_name ?? "",
                sector: updatedProfile.sector ?? "",
                contact_name: updatedProfile.contact_name ?? "",
                phone: updatedProfile.phone ?? "",
            });
            setSuccessMessage("Profile updated successfully.");
            setLoadError(null);
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : "Failed to update profile");
        } finally {
            setSaving(false);
        }
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="Profile"
                description="Update your local company details in Volt-Plan. Company name, sector, contact name, and phone are editable; Asgardio-managed identity fields stay read-only."
            />

            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
                <Card className="shadow-soft">
                    <CardHeader>
                        <CardTitle>Edit profile</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {loadError ? (
                            <Alert variant="destructive">
                                <AlertDescription>{loadError}</AlertDescription>
                            </Alert>
                        ) : null}
                        {successMessage ? (
                            <Alert>
                                <AlertDescription>{successMessage}</AlertDescription>
                            </Alert>
                        ) : null}
                        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="company_name">Company name</Label>
                                <Input id="company_name" {...form.register("company_name")} />
                                {form.formState.errors.company_name ? (
                                    <p className="text-xs text-destructive">
                                        {form.formState.errors.company_name.message}
                                    </p>
                                ) : null}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="sector">Sector</Label>
                                <Input id="sector" {...form.register("sector")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input id="phone" {...form.register("phone")} />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="contact_name">Contact name</Label>
                                <Input id="contact_name" {...form.register("contact_name")} />
                            </div>
                            <Button className="md:col-span-2" type="submit" disabled={saving}>
                                {saving ? "Saving..." : "Save changes"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="shadow-soft">
                    <CardHeader>
                        <CardTitle>Asgardio-managed identity</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                            <p className="text-xs uppercase text-muted-foreground">Email</p>
                            <p className="text-sm font-medium text-foreground">{user?.email ?? "-"}</p>
                        </div>
                        <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                            <p className="text-xs uppercase text-muted-foreground">Role</p>
                            <Badge variant="secondary" className="capitalize">
                                {user?.role.replace("_", " ")}
                            </Badge>
                        </div>
                        <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
                            <p className="text-xs uppercase text-muted-foreground">Verification</p>
                            <p className="text-sm font-medium text-foreground">
                                {user?.is_verified ? "Verified in Asgardio" : "Not verified"}
                            </p>
                        </div>
                        <div className="rounded-lg border border-dashed bg-background p-4 text-sm text-muted-foreground">
                            These fields are synced from Asgardio and cannot be edited here. Use the identity provider if they need to change.
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};