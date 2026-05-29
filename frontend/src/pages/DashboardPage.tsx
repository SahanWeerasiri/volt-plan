import { useEffect, useMemo, useState } from "react";
import { getDashboard } from "../api/dashboard";
import type { DashboardKpi, SavedSession, ReportRecord } from "../types/common";
import { MetricCard } from "../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { formatDate } from "../utils/formatters";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { BarChart3, FileText, Sparkles, Clock3, ShieldCheck, TrendingUp } from "lucide-react";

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
			<div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-soft sm:p-8">
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(2,40,89,0.08),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(28,203,240,0.10),transparent_30%)]" />
				<div className="relative flex flex-wrap items-start justify-between gap-6">
					<div className="max-w-2xl space-y-3">
						<div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 text-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
							<Sparkles className="h-3.5 w-3.5" />
							Operations Overview
						</div>
						<div className="space-y-2">
							<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
								Dashboard
							</h1>
							<p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
								Monitor activity, sessions, and reports across modules from one place.
							</p>
						</div>
						<div className="flex flex-wrap gap-3">
							<Button asChild className="shadow-sm">
								<Link to="/modules/tco">Start new analysis</Link>
							</Button>
							<Button asChild variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
								<Link to="/reports">View reports</Link>
							</Button>
						</div>
					</div>

					<div className="grid min-w-[280px] gap-3 sm:grid-cols-3 lg:min-w-[420px] lg:grid-cols-3">
						<div className="rounded-2xl border border-white/10 bg-white/10 p-4 shadow-soft backdrop-blur-md text-white">
							<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
								Sessions
							</p>
							<p className="mt-2 text-3xl font-semibold text-foreground">{sessions.length}</p>
							<div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
								<BarChart3 className="h-3.5 w-3.5" />
								Live activity
							</div>
						</div>
						<div className="rounded-2xl border border-white/10 bg-white/10 p-4 shadow-soft backdrop-blur-md text-white">
							<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
								Reports
							</p>
							<p className="mt-2 text-3xl font-semibold text-foreground">{reports.length}</p>
							<div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
								<FileText className="h-3.5 w-3.5" />
								Generated
							</div>
						</div>
						<div className="rounded-2xl border border-white/10 bg-white/10 p-4 shadow-soft backdrop-blur-md text-white">
							<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
								Status
							</p>
							<p className="mt-2 text-3xl font-semibold text-foreground">{loading ? "..." : "Ready"}</p>
							<div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
								<ShieldCheck className="h-3.5 w-3.5" />
								System healthy
							</div>
						</div>
					</div>
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-3">
				<MetricCard label="Total Sessions" value={String(sessions.length)} helper="All modules combined" />
				<MetricCard label="Total Reports" value={String(reports.length)} helper="Generated across workflows" />
				<MetricCard label="System Status" value={loading ? "Loading..." : "Ready"} helper="Dashboard data refreshed" />
			</div>

			{user?.role === "admin" ? (
				<Card className="shadow-soft border-white/10 bg-white/5 backdrop-blur-md text-white">
					<CardHeader className="pb-5">
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div className="space-y-2">
								<CardTitle className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
									Volt-Plan KPI Watchlist
								</CardTitle>
								<p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
									Track the year-one commercial signals that determine whether the rollout is on target.
								</p>
							</div>
							<Badge
								variant={needsStrategicReview ? "destructive" : "secondary"}
								className="rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]"
							>
								{needsStrategicReview ? "Strategic review needed" : "On track"}
							</Badge>
						</div>
					</CardHeader>
					<CardContent className="space-y-5">
						{reviewSummary ? (
							<p className="rounded-2xl border border-destructive/20 bg-destructive/10 px-5 py-4 text-sm leading-relaxed text-white backdrop-blur-md sm:text-base">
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
									variant={kpi.needsReview ? "danger" : kpi.status === "on_track" ? "success" : "default"}
								/>
							))}
						</div>
					</CardContent>
				</Card>
			) : null}

			{user?.role === "sales_rep" ? (
				<Card className="shadow-soft border-white/10 bg-white/5 backdrop-blur-md text-white">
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
							<div className="rounded-lg border-white/10 bg-white/5 backdrop-blur-md px-4 py-3">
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

			<div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
				<Card className="overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-soft text-white">
					<CardHeader className="border-b border-white/10 bg-white/5 backdrop-blur-md">
						<div className="flex items-center justify-between gap-3">
							<div>
								<CardTitle>Recent sessions</CardTitle>
								<p className="mt-1 text-sm text-muted-foreground">The latest saved analysis sessions.</p>
							</div>
							<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-white">
								<Clock3 className="h-4 w-4" />
							</div>
						</div>
					</CardHeader>
					<CardContent className="p-5 sm:p-6">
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
										className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 transition-colors hover:border-white/20 hover:bg-white/10 backdrop-blur-md"
									>
										<div className="min-w-0 flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<p className="truncate text-sm font-semibold text-foreground">
												{session.sessionName || "Untitled"}
												</p>
												<Badge variant="secondary" className="text-[10px] uppercase tracking-wide">
													{getModuleLabel(session.module)}
												</Badge>
											</div>
											{getSessionOwnerLabel(session) ? (
												<p className="mt-1 text-xs text-muted-foreground">{getSessionOwnerLabel(session)}</p>
											) : null}
										</div>
										<Button
											asChild
											variant="ghost"
											size="sm"
											className="ml-2 shrink-0 whitespace-nowrap"
										>
											<Link to={getModuleLink(session.module, session.id)}>
												Load
											</Link>
										</Button>
										{session.isAssignedClientSession ? (
											<Badge variant="secondary" className="ml-2 shrink-0 whitespace-nowrap">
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

				<Card className="overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl shadow-soft text-white">
					<CardHeader className="border-b border-white/10 bg-white/5 backdrop-blur-md">
						<div className="flex items-center justify-between gap-3">
							<div>
								<CardTitle>Recent reports</CardTitle>
								<p className="mt-1 text-sm text-muted-foreground">Recent outputs ready for review.</p>
							</div>
							<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-white">
								<TrendingUp className="h-4 w-4" />
							</div>
						</div>
					</CardHeader>
					<CardContent className="p-5 sm:p-6">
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
										className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4 transition-colors hover:border-white/20 hover:bg-white/10 backdrop-blur-md"
									>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-semibold text-foreground">{report.clientName}</p>
											<div className="mt-1 flex items-center gap-2">
												<Badge variant={getReportTypeBadgeVariant(report.reportType)} className="text-[10px] uppercase tracking-wide">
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
