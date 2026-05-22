import { useEffect, useMemo, useState } from "react";
import { accessAdminSession, listAdminSessions, listAdminUsers, listAuditLogs, listLeads, reassignLead } from "../../api/admin";
import type { AdminSession, AdminUser, AuditLog, Lead } from "../../types/admin";
import { PageHeader } from "../../components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/Input";
import { VehicleDBPage } from "./VehicleDBPage";
import { TariffTablePage } from "./TariffTablePage";
import { EmissionFactorPage } from "./EmissionFactorPage";
import { FinancingPartnerPage } from "./FinancingPartnerPage";
import { ChargerSpecPage } from "./ChargerSpecPage";
import { RefDataConfigPage } from "./RefDataConfigPage";
import { SimulatorConfigPage } from "./SimulatorConfigPage";
import { EsgConfigPage } from "./EsgConfigPage";
import { MatchmakerConfigPage } from "./MatchmakerConfigPage";
import DataProtectionPage from "./DataProtectionPage";

export const AdminLayout = () => {
	const [leads, setLeads] = useState<Lead[]>([]);
	const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
	const [sessions, setSessions] = useState<AdminSession[]>([]);
	const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
	const [selectedRepByLead, setSelectedRepByLead] = useState<Record<string, string>>({});
	const [savingLeadId, setSavingLeadId] = useState<string | null>(null);
	const [leadMessage, setLeadMessage] = useState<string | null>(null);
	const [accessDialogOpen, setAccessDialogOpen] = useState(false);
	const [selectedSession, setSelectedSession] = useState<AdminSession | null>(null);
	const [accessReason, setAccessReason] = useState("");
	const [accessLoading, setAccessLoading] = useState(false);
	const [accessMessage, setAccessMessage] = useState<string | null>(null);
	const [openedSession, setOpenedSession] = useState<AdminSession | null>(null);

	useEffect(() => {
		Promise.all([listLeads(), listAuditLogs(), listAdminUsers(), listAdminSessions()]).then(([leadData, auditData, userData, sessionData]) => {
			setLeads(leadData);
			setAuditLogs(auditData);
			setAdminUsers(userData);
			setSessions(sessionData);
			setSelectedRepByLead(Object.fromEntries(leadData.map((lead) => [lead.id, lead.assigned_rep_id ?? ""])));
		});
	}, []);

	const salesReps = useMemo(
		() => adminUsers.filter((user) => user.role === "sales_rep"),
		[adminUsers]
	);

	const latestAuditLogs = useMemo(
		() =>
			[...auditLogs]
				.sort((a, b) => {
					const aTime = new Date(a.created_at ?? 0).getTime();
					const bTime = new Date(b.created_at ?? 0).getTime();
					return bTime - aTime;
				})
				.slice(0, 10),
		[auditLogs]
	);

	const handleReassignLead = async (leadId: string) => {
		setSavingLeadId(leadId);
		setLeadMessage(null);
		try {
			const updatedLead = await reassignLead(leadId, selectedRepByLead[leadId] || null);
			setLeads((current) => current.map((lead) => (lead.id === leadId ? updatedLead : lead)));
			setSelectedRepByLead((current) => ({
				...current,
				[leadId]: updatedLead.assigned_rep_id ?? "",
			}));
			setLeadMessage("Lead reassigned successfully.");
		} catch (error) {
			setLeadMessage(error instanceof Error ? error.message : "Failed to reassign lead");
		} finally {
			setSavingLeadId(null);
		}
	};

	const openSessionAccess = (session: AdminSession) => {
		setSelectedSession(session);
		setAccessReason("");
		setAccessMessage(null);
		setAccessDialogOpen(true);
	};

	const handleAccessSession = async () => {
		if (!selectedSession) return;
		if (!accessReason.trim()) {
			setAccessMessage("Please enter a reason before opening the session.");
			return;
		}
		setAccessLoading(true);
		setAccessMessage(null);
		try {
			const opened = await accessAdminSession(selectedSession.id, accessReason.trim());
			setOpenedSession({
				...selectedSession,
				...opened,
			});
			setAccessDialogOpen(false);
			setAccessMessage(`Session opened and logged for ${selectedSession.owner_email ?? selectedSession.owner_user_id ?? "client"}.`);
		} catch (error) {
			setAccessMessage(error instanceof Error ? error.message : "Failed to access session");
		} finally {
			setAccessLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<PageHeader
				title="Admin Panel"
				description="Manage shared platform reference data and module-specific operating configs."
			/>

			<Card className="shadow-soft">
				<CardHeader>
					<CardTitle>Configuration groups</CardTitle>
				</CardHeader>
				<CardContent className="grid gap-4 md:grid-cols-2">
					<div className="space-y-2">
						<p className="text-sm font-semibold text-foreground">Common platform configs</p>
						<p className="text-sm text-muted-foreground">These values feed multiple modules and should be maintained centrally by admin.</p>
						<ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
							<li>Vehicle database for TCO and Matchmaker</li>
							<li>Tariff tables for TCO and Simulator</li>
							<li>Emission factors and carbon credit parameters for ESG</li>
							<li>Financing partners for TCO and Matchmaker inquiry context</li>
							<li>Charger specs and reference data for simulator calculations</li>
						</ul>
					</div>
					<div className="space-y-2">
						<p className="text-sm font-semibold text-foreground">Module-specific configs</p>
						<p className="text-sm text-muted-foreground">These are the knobs each module depends on most directly.</p>
						<ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
							<li>TCO: tariffs, financing partners, vehicle cost data</li>
							<li>Simulator: charger specs, reference data, vehicle range data</li>
							<li>ESG: emission factors, diesel price, USD/LKR, VCM price</li>
							<li>Matchmaker: min scoring threshold for recommendations</li>
						</ul>
					</div>
				</CardContent>
			</Card>

			<Tabs defaultValue="vehicles">
				<TabsList className="flex flex-wrap">
					<TabsTrigger value="vehicles">Vehicles</TabsTrigger>
					<TabsTrigger value="tariffs">Tariffs</TabsTrigger>
					<TabsTrigger value="emissions">Emissions</TabsTrigger>
					<TabsTrigger value="financing">Financing</TabsTrigger>
					<TabsTrigger value="chargers">Chargers</TabsTrigger>
					<TabsTrigger value="reference">Reference</TabsTrigger>
					<TabsTrigger value="simulator">Simulator</TabsTrigger>
					<TabsTrigger value="esg">ESG</TabsTrigger>
					<TabsTrigger value="matchmaker">Matchmaker</TabsTrigger>
					<TabsTrigger value="data-protection">Data Protection</TabsTrigger>
					<TabsTrigger value="sessions">Sessions</TabsTrigger>
					<TabsTrigger value="leads">Leads</TabsTrigger>
					<TabsTrigger value="audit">Audit Logs</TabsTrigger>
				</TabsList>

				<TabsContent value="vehicles"><VehicleDBPage /></TabsContent>
				<TabsContent value="tariffs"><TariffTablePage /></TabsContent>
				<TabsContent value="emissions"><EmissionFactorPage /></TabsContent>
				<TabsContent value="financing"><FinancingPartnerPage /></TabsContent>
				<TabsContent value="chargers"><ChargerSpecPage /></TabsContent>
				<TabsContent value="reference"><RefDataConfigPage /></TabsContent>
				<TabsContent value="simulator"><SimulatorConfigPage /></TabsContent>
				<TabsContent value="esg"><EsgConfigPage /></TabsContent>
				<TabsContent value="matchmaker"><MatchmakerConfigPage /></TabsContent>
				<TabsContent value="data-protection"><DataProtectionPage /></TabsContent>

				<TabsContent value="sessions">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Client sessions</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p className="text-sm text-muted-foreground">
								Open a client session only with a logged reason. This action is recorded for the client.
							</p>
							{accessMessage ? <p className="text-sm text-muted-foreground">{accessMessage}</p> : null}
							{sessions.map((session) => (
								<div key={session.id} className="space-y-3 rounded-lg border bg-background px-4 py-3">
									<div className="flex flex-wrap items-center justify-between gap-3">
										<div>
											<p className="font-semibold text-foreground">{session.session_name || session.id}</p>
											<p className="text-xs text-muted-foreground">
												{session.owner_company_name || session.owner_email || session.owner_user_id} · {session.module ?? "module"}
											</p>
										</div>
										<Badge variant="secondary">{session.owner_role ?? "client"}</Badge>
									</div>
									<div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
										<p className="text-xs text-muted-foreground">
											Updated {session.updated_at ?? session.created_at ?? "-"}
										</p>
										<Button onClick={() => openSessionAccess(session)}>Open session</Button>
									</div>
								</div>
							))}
							{sessions.length === 0 ? <p className="text-sm text-muted-foreground">No sessions available.</p> : null}
						</CardContent>
					</Card>

					{openedSession ? (
						<Card className="mt-6 shadow-soft">
							<CardHeader>
								<CardTitle>Opened session snapshot</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3 text-sm">
								<p><span className="font-semibold">Session:</span> {openedSession.session_name || openedSession.id}</p>
								<p><span className="font-semibold">Client:</span> {openedSession.owner_company_name || openedSession.owner_email || openedSession.owner_user_id}</p>
								<div>
									<p className="font-semibold mb-1">Input snapshot</p>
									<pre className="max-h-72 overflow-auto rounded-md border bg-muted p-3 text-xs">{JSON.stringify(openedSession.input_snapshot, null, 2)}</pre>
								</div>
								{openedSession.output_snapshot ? (
									<div>
										<p className="font-semibold mb-1">Output snapshot</p>
										<pre className="max-h-72 overflow-auto rounded-md border bg-muted p-3 text-xs">{JSON.stringify(openedSession.output_snapshot, null, 2)}</pre>
									</div>
								) : null}
							</CardContent>
						</Card>
					) : null}
				</TabsContent>

				<TabsContent value="leads">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Lead management</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{leadMessage ? <p className="text-sm text-muted-foreground">{leadMessage}</p> : null}
							{leads.map((lead) => (
								<div key={lead.id} className="space-y-3 rounded-lg border bg-background px-4 py-3">
									<div className="flex flex-wrap items-center justify-between gap-3">
										<div>
											<p className="font-semibold text-foreground">Lead {lead.id}</p>
											<p className="text-xs text-muted-foreground">Vehicle {lead.vehicle_id ?? "-"} · Status {lead.status ?? "-"}</p>
										</div>
										<Badge variant="secondary">Rep {lead.assigned_rep_id ?? "unassigned"}</Badge>
									</div>
									<div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
										<div className="space-y-2">
											<Label htmlFor={`rep-${lead.id}`}>Assign sales rep</Label>
											<select
												id={`rep-${lead.id}`}
												className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
												value={selectedRepByLead[lead.id] ?? ""}
												onChange={(event) =>
													setSelectedRepByLead((current) => ({
														...current,
														[lead.id]: event.target.value,
													}))
												}
											>
												<option value="">Unassigned</option>
												{salesReps.map((rep) => (
													<option key={rep.id} value={rep.id}>
														{rep.company_name} · {rep.email}
													</option>
												))}
											</select>
										</div>
										<Button
											onClick={() => handleReassignLead(lead.id)}
											disabled={savingLeadId === lead.id}
										>
											{savingLeadId === lead.id ? "Saving..." : "Save assignment"}
										</Button>
									</div>
								</div>
							))}
							{leads.length === 0 ? <p className="text-sm text-muted-foreground">No leads yet.</p> : null}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="audit">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Audit trail</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							<p className="text-sm text-muted-foreground">
								Showing latest {latestAuditLogs.length} of {auditLogs.length} audits
							</p>
							{latestAuditLogs.map((log) => (
								<div key={log.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3">
									<div>
										<p className="font-semibold text-foreground">{log.action}</p>
										<p className="text-xs text-muted-foreground">{log.entity_type ?? "-"} · {log.created_at ?? "-"}</p>
									</div>
									<Badge variant="secondary">{log.user_id ?? "system"}</Badge>
								</div>
							))}
							{latestAuditLogs.length === 0 ? <p className="text-sm text-muted-foreground">No audit logs yet.</p> : null}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>

			<Dialog open={accessDialogOpen} onOpenChange={setAccessDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Open client session</DialogTitle>
						<DialogDescription>
							Enter a short reason. This will be stored in the audit trail and shown to the client.
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-2">
						<Label htmlFor="session-access-reason">Reason</Label>
						<Input
							id="session-access-reason"
							value={accessReason}
							onChange={(event) => setAccessReason(event.target.value)}
							placeholder="e.g. support follow-up for fleet deployment review"
							disabled={accessLoading}
						/>
					</div>
					{selectedSession ? (
						<p className="text-xs text-muted-foreground">
							Opening {selectedSession.session_name || selectedSession.id} for {selectedSession.owner_company_name || selectedSession.owner_email || selectedSession.owner_user_id}.
						</p>
					) : null}
					<DialogFooter>
						<Button variant="outline" onClick={() => setAccessDialogOpen(false)} disabled={accessLoading}>
							Cancel
						</Button>
						<Button onClick={handleAccessSession} disabled={accessLoading}>
							{accessLoading ? "Opening..." : "Open session"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};
