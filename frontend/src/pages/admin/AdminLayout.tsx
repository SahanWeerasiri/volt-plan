import { useEffect, useState } from "react";
import { listAuditLogs, listLeads } from "../../api/admin";
import type { AuditLog, Lead } from "../../types/admin";
import { PageHeader } from "../../components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Badge } from "../../components/ui/Badge";
import { VehicleDBPage } from "./VehicleDBPage";
import { TariffTablePage } from "./TariffTablePage";
import { EmissionFactorPage } from "./EmissionFactorPage";
import { FinancingPartnerPage } from "./FinancingPartnerPage";
import { ChargerSpecPage } from "./ChargerSpecPage";
import { RefDataConfigPage } from "./RefDataConfigPage";
import { SimulatorConfigPage } from "./SimulatorConfigPage";
import { EsgConfigPage } from "./EsgConfigPage";
import { MatchmakerConfigPage } from "./MatchmakerConfigPage";

export const AdminLayout = () => {
	const [leads, setLeads] = useState<Lead[]>([]);
	const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

	useEffect(() => {
		Promise.all([listLeads(), listAuditLogs()]).then(([leadData, auditData]) => {
			setLeads(leadData);
			setAuditLogs(auditData);
		});
	}, []);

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

				<TabsContent value="leads">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Lead management</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{leads.map((lead) => (
								<div key={lead.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3">
									<div>
										<p className="font-semibold text-foreground">Lead {lead.id}</p>
										<p className="text-xs text-muted-foreground">Vehicle {lead.vehicle_id ?? "-"} · Status {lead.status ?? "-"}</p>
									</div>
									<Badge variant="secondary">Rep {lead.assigned_rep_id ?? "unassigned"}</Badge>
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
							{auditLogs.map((log) => (
								<div key={log.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3">
									<div>
										<p className="font-semibold text-foreground">{log.action}</p>
										<p className="text-xs text-muted-foreground">{log.entity_type ?? "-"}</p>
									</div>
									<Badge variant="secondary">{log.user_id ?? "system"}</Badge>
								</div>
							))}
							{auditLogs.length === 0 ? <p className="text-sm text-muted-foreground">No audit logs yet.</p> : null}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};
