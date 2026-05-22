import { useEffect, useMemo, useState } from "react";
import { getDashboard } from "../api/dashboard";
import type { DashboardKpi, SavedSession, ReportRecord } from "../types/common";
import { PageHeader } from "../components/layout/PageHeader";
import { MetricCard } from "../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { formatDate } from "../utils/formatters";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export const DashboardPage = () => {
	const { user } = useAuthStore();
	const [sessions, setSessions] = useState<SavedSession[]>([]);
	const [reports, setReports] = useState<ReportRecord[]>([]);
	const [kpis, setKpis] = useState<DashboardKpi[]>([]);
	const [somCapacity, setSomCapacity] = useState<NonNullable<import("../types/common").DashboardSnapshot["somCapacity"]> | null>(null);
	const [needsStrategicReview, setNeedsStrategicReview] = useState(false);
	const [reviewSummary, setReviewSummary] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);

	const loadDashboard = async () => {
		setLoading(true);
		try {
			const snapshot = await getDashboard();
			setSessions(snapshot.sessions);
			setReports(snapshot.reports);
			setKpis(snapshot.kpis);
			setSomCapacity(snapshot.somCapacity);
			setNeedsStrategicReview(snapshot.needsStrategicReview);
			setReviewSummary(snapshot.reviewSummary);
		} catch {
			setSessions([]);
			setReports([]);
			setKpis([]);
			setSomCapacity(null);
			setNeedsStrategicReview(false);
			setReviewSummary(null);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		void loadDashboard();
	}, []);


	const getModuleLabel = (module: string) => {
		const labels: Record<string, string> = {
			tco: "TCO Calculator",
			simulator: "Simulator",
			esg: "ESG Evaluator",
			matchmaker: "Matchmaker",
		};
		return labels[module] || module;
	};

	const getSessionOwnerLabel = (session: SavedSession) => {
		if (!session.ownerCompanyName) {
			return null;
		}

		if (session.ownerUserId && session.ownerUserId === user?.id) {
			return "My session";
		}

		if (session.isAssignedClientSession) {
			return `Client: ${session.ownerCompanyName}`;
		}

		if (user?.role === "admin") {
			return `${session.ownerCompanyName} · ${session.ownerRole || "user"}`;
		}

		return session.ownerCompanyName;
	};

	const getModuleLink = (module: string, sessionId: string) => {
		const links: Record<string, string> = {
			tco: `/modules/tco?session=${sessionId}`,
			simulator: `/modules/simulator?session=${sessionId}`,
			esg: `/modules/esg?session=${sessionId}`,
			matchmaker: `/modules/matchmaker?session=${sessionId}`,
		};
		return links[module] || "#";
	};

	const getReportTypeLabel = (type: string) => {
		const labels: Record<string, string> = {
			esg: "ESG Report",
			tco_summary: "TCO Summary",
		};
		return labels[type] || type;
	};

	const getReportTypeBadgeVariant = (type: string) => {
		return type === "esg" ? "default" : "secondary";
	};

	const assignedClientSessions = useMemo(
		() => sessions.filter((session) => session.isAssignedClientSession),
		[sessions]
	);

	const kpiCards = kpis;

	return (
		<div className="space-y-6">
			<PageHeader
				title="Dashboard"
				description="Monitor activity, sessions, and reports across modules."
				actions={
					<Button asChild>
						<Link to="/modules/tco">Start new analysis</Link>
					</Button>
				}
			/>

			<div className="grid gap-4 md:grid-cols-3">
				<MetricCard label="Total Sessions" value={String(sessions.length)} />
				<MetricCard label="Total Reports" value={String(reports.length)} />
				<MetricCard label="Status" value={loading ? "Loading..." : "Ready"} />
			</div>

			{user?.role === "admin" ? (
				<Card className="shadow-soft border-primary/20 bg-primary/5">
					<CardHeader>
						<div className="flex flex-wrap items-center justify-between gap-3">
							<CardTitle>Volt-Plan KPI Watchlist</CardTitle>
							<Badge variant={needsStrategicReview ? "destructive" : "secondary"}>
								{needsStrategicReview ? "Strategic review needed" : "On track"}
							</Badge>
						</div>
					</CardHeader>
					<CardContent className="space-y-4">
						{reviewSummary ? (
							<p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
								{reviewSummary}
							</p>
						) : null}
						<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
							{kpiCards.map((kpi) => (
								<MetricCard
									key={kpi.key}
									label={kpi.label}
									value={kpi.displayValue}
									helper={`Target: ${kpi.unit === "%" ? `${kpi.target.toFixed(0)}%` : kpi.target.toLocaleString()} · ${kpi.progressPct.toFixed(1)}% of target`}
									variant={kpi.needsReview ? "warning" : kpi.status === "on_track" ? "success" : "default"}
								/>
							))}
						</div>
					</CardContent>
				</Card>
			) : null}

			{user?.role === "sales_rep" ? (
				<Card className="shadow-soft border-primary/20 bg-primary/5">
					<CardHeader>
						<CardTitle>Sales Rep View</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<p className="text-sm text-foreground">
								You can review your own sessions and assigned client sessions here.
							</p>
							<p className="text-xs text-muted-foreground">
								Assigned client sessions: {assignedClientSessions.length}
							</p>
						</div>
						{somCapacity ? (
							<div className="rounded-lg border bg-background px-4 py-3">
								<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
									Year 1 SOM ceiling
								</p>
								<p className="mt-1 text-2xl font-semibold text-foreground">
									{somCapacity.somCeilingAccounts.toFixed(0)} accounts
								</p>
								<p className="mt-2 text-sm text-muted-foreground">
									Based on {somCapacity.salesRepCount} sales reps × {somCapacity.accountsPerRep.toFixed(0)} accounts per rep.
								</p>
								<p className="mt-2 text-xs text-muted-foreground">{somCapacity.note}</p>
								{somCapacity.hiringSignal ? (
									<Badge variant="secondary" className="mt-3">
										Capacity below 100 accounts: hiring signal
									</Badge>
								) : null}
							</div>
						) : null}
						<Button asChild variant="outline">
							<Link to="/sales-rep/leads">Open My Leads</Link>
						</Button>
					</CardContent>
				</Card>
			) : null}

			<div className="grid gap-6 lg:grid-cols-2">
				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent sessions</CardTitle>
					</CardHeader>
					<CardContent>
						{loading ? (
							<div className="space-y-2">
								{[...Array(3)].map((_, i) => (
									<div key={i} className="h-16 rounded-lg border bg-muted animate-pulse" />
								))}
							</div>
						) : sessions.length > 0 ? (
							<div className="space-y-3">
								{sessions.slice(0, 5).map((session) => (
									<div
										key={session.id}
										className="flex items-center justify-between rounded-lg border bg-background px-4 py-3 hover:bg-muted/30 transition-colors"
									>
										<div className="min-w-0 flex-1">
											<p className="text-sm font-semibold text-foreground truncate">
												{session.sessionName || "Untitled"}
											</p>
											<p className="text-xs text-muted-foreground">{getModuleLabel(session.module)}</p>
											{getSessionOwnerLabel(session) ? (
												<p className="text-xs text-muted-foreground">{getSessionOwnerLabel(session)}</p>
											) : null}
										</div>
										<Button
											asChild
											variant="ghost"
											size="sm"
											className="ml-2 whitespace-nowrap"
										>
											<Link to={getModuleLink(session.module, session.id)}>
												Load
											</Link>
										</Button>
										{session.isAssignedClientSession ? (
											<Badge variant="secondary" className="ml-2 whitespace-nowrap">
												Assigned client
											</Badge>
										) : null}
									</div>
								))}
							</div>
						) : (
							<p className="text-sm text-muted-foreground">No sessions yet</p>
						)}
					</CardContent>
				</Card>

				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent reports</CardTitle>
					</CardHeader>
					<CardContent>
						{loading ? (
							<div className="space-y-2">
								{[...Array(3)].map((_, i) => (
									<div key={i} className="h-16 rounded-lg border bg-muted animate-pulse" />
								))}
							</div>
						) : reports.length > 0 ? (
							<div className="space-y-3">
								{reports.slice(0, 5).map((report) => (
									<div
										key={report.id}
										className="flex items-center justify-between rounded-lg border bg-background px-4 py-3 hover:bg-muted/30 transition-colors"
									>
										<div className="min-w-0 flex-1">
											<p className="text-sm font-semibold text-foreground truncate">
												{report.clientName}
											</p>
											<div className="flex items-center gap-2 mt-1">
												<Badge variant={getReportTypeBadgeVariant(report.reportType)} className="text-xs">
													{getReportTypeLabel(report.reportType)}
												</Badge>
												<span className="text-xs text-muted-foreground">
													{formatDate(report.createdAt)}
												</span>
											</div>
										</div>
									</div>
								))}
							</div>
						) : (
							<p className="text-sm text-muted-foreground">No reports yet</p>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
