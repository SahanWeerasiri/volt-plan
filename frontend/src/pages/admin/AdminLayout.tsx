import { useEffect, useState } from "react";
import {
	listVehicles,
	listTariffs,
	listEmissions,
	listFinancing,
	listChargers,
	listLeads,
	listAuditLogs,
	getRefConfig,
} from "../../api/admin";
import type {
	AuditLog,
	BYDVehicle,
	ChargerSpec,
	EmissionFactor,
	FinancingPartner,
	Lead,
	RefDataConfig,
	TariffTable,
} from "../../types/admin";
import { PageHeader } from "../../components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Badge } from "../../components/ui/Badge";
import { formatNumber } from "../../utils/formatters";

export const AdminLayout = () => {
	const [vehicles, setVehicles] = useState<BYDVehicle[]>([]);
	const [tariffs, setTariffs] = useState<TariffTable[]>([]);
	const [emissions, setEmissions] = useState<EmissionFactor[]>([]);
	const [financing, setFinancing] = useState<FinancingPartner[]>([]);
	const [chargers, setChargers] = useState<ChargerSpec[]>([]);
	const [leads, setLeads] = useState<Lead[]>([]);
	const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
	const [refConfig, setRefConfig] = useState<RefDataConfig | null>(null);

	useEffect(() => {
		Promise.all([
			listVehicles(),
			listTariffs(),
			listEmissions(),
			listFinancing(),
			listChargers(),
			listLeads(),
			listAuditLogs(),
			getRefConfig(),
		]).then(
			([vehicles, tariffs, emissions, financing, chargers, leads, auditLogs, refConfig]) => {
				setVehicles(vehicles);
				setTariffs(tariffs);
				setEmissions(emissions);
				setFinancing(financing);
				setChargers(chargers);
				setLeads(leads);
				setAuditLogs(auditLogs);
				setRefConfig(refConfig);
			}
		);
	}, []);

	return (
		<div className="space-y-6">
			<PageHeader
				title="Admin Panel"
				description="Manage reference data, users, and audit logs."
			/>

			<Tabs defaultValue="vehicles">
				<TabsList>
					<TabsTrigger value="vehicles">Vehicles</TabsTrigger>
					<TabsTrigger value="tariffs">Tariffs</TabsTrigger>
					<TabsTrigger value="emissions">Emissions</TabsTrigger>
					<TabsTrigger value="financing">Financing</TabsTrigger>
					<TabsTrigger value="chargers">Chargers</TabsTrigger>
					<TabsTrigger value="reference">Reference Config</TabsTrigger>
					<TabsTrigger value="leads">Leads</TabsTrigger>
					<TabsTrigger value="audit">Audit Logs</TabsTrigger>
				</TabsList>

				<TabsContent value="vehicles">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>BYD vehicles</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{vehicles.map((vehicle) => (
								<div
									key={vehicle.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{vehicle.modelName}</p>
										<p className="text-xs text-muted-foreground">
											{vehicle.vehicleType} · Range {vehicle.rangeKm} km · Payload {vehicle.payloadKg} kg
										</p>
									</div>
									<Badge variant={vehicle.isActive ? "default" : "secondary"}>
										{vehicle.isActive ? "Active" : "Inactive"}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="tariffs">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Tariff revisions</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{tariffs.map((tariff) => (
								<div
									key={tariff.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground capitalize">{tariff.category}</p>
										<p className="text-xs text-muted-foreground">
											Base rate {formatNumber(tariff.baseRate)} · Demand charge {formatNumber(tariff.demandCharge)}
										</p>
									</div>
									<Badge variant={tariff.isCurrent ? "default" : "secondary"}>
										{tariff.isCurrent ? "Current" : "Archived"}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="emissions">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Emission factors</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{emissions.map((item) => (
								<div
									key={item.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{item.factorType}</p>
										<p className="text-xs text-muted-foreground">
											{formatNumber(item.value)} {item.unit}
										</p>
									</div>
									<Badge variant={item.isCurrent ? "default" : "secondary"}>
										{item.isCurrent ? "Current" : "Archived"}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="financing">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Financing partners</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{financing.map((partner) => (
								<div
									key={partner.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{partner.partnerName}</p>
										<p className="text-xs text-muted-foreground">
											{formatNumber(partner.annualRatePct)}% · Tenure {partner.minTenure}-{partner.maxTenure} months
										</p>
									</div>
									<Badge variant={partner.isActive ? "default" : "secondary"}>
										{partner.isActive ? "Active" : "Inactive"}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="chargers">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Charger specs</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{chargers.map((charger) => (
								<div
									key={charger.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{charger.chargerType}</p>
										<p className="text-xs text-muted-foreground">
											{charger.powerKw} kW · LKR {formatNumber(charger.unitCostLkr)}
										</p>
									</div>
									<Badge variant={charger.isActive ? "default" : "secondary"}>
										{charger.isActive ? "Active" : "Inactive"}
									</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="reference">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Reference configuration</CardTitle>
						</CardHeader>
						<CardContent className="grid gap-4 md:grid-cols-3">
							<div>
								<p className="text-xs text-muted-foreground">Diesel price</p>
								<p className="text-lg font-semibold text-foreground">LKR {formatNumber(refConfig?.dieselPriceLkr ?? 0)}</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">USD/LKR</p>
								<p className="text-lg font-semibold text-foreground">{formatNumber(refConfig?.usdLkrRate ?? 0)}</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">VCM price</p>
								<p className="text-lg font-semibold text-foreground">USD {formatNumber(refConfig?.vcmPriceUsd ?? 0)}</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">Match score min</p>
								<p className="text-lg font-semibold text-foreground">{formatNumber(refConfig?.minMatchScore ?? 0)}%</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">SoC buffer</p>
								<p className="text-lg font-semibold text-foreground">{formatNumber(refConfig?.socBufferPct ?? 0)}%</p>
							</div>
							<div>
								<p className="text-xs text-muted-foreground">Discount rate</p>
								<p className="text-lg font-semibold text-foreground">{formatNumber(refConfig?.discountRatePct ?? 0)}%</p>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="leads">
					<Card className="shadow-soft">
						<CardHeader>
							<CardTitle>Lead management</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{leads.map((lead) => (
								<div
									key={lead.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{lead.clientName}</p>
										<p className="text-xs text-muted-foreground">
											{lead.vehicleModel} · {lead.status}
										</p>
									</div>
									<Badge variant="secondary">{lead.assignedRep}</Badge>
								</div>
							))}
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
								<div
									key={log.id}
									className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="font-semibold text-foreground">{log.action}</p>
										<p className="text-xs text-muted-foreground">{log.entityType}</p>
									</div>
									<Badge variant="secondary">{log.userName}</Badge>
								</div>
							))}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
};
