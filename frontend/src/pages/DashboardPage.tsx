import { useEffect, useState } from "react";
import { listSessions, listReports } from "../api/dashboard";
import type { SavedSession } from "../types/common";
import type { ReportRecord } from "../types/common";
import { PageHeader } from "../components/layout/PageHeader";
import { MetricCard } from "../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { formatDate } from "../utils/formatters";
import { Link } from "react-router-dom";

export const DashboardPage = () => {
	const [sessions, setSessions] = useState<SavedSession[]>([]);
	const [reports, setReports] = useState<ReportRecord[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		Promise.all([
			listSessions().then(setSessions).catch(() => setSessions([])),
			listReports().then(setReports).catch(() => setReports([])),
		]).finally(() => setLoading(false));
	}, []);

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

			<div className="grid gap-6 lg:grid-cols-2">
				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent sessions</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{sessions.length > 0 ? (
							sessions.slice(0, 5).map((session) => (
								<div
									key={session.id}
									className="flex items-center justify-between rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="text-sm font-semibold text-foreground">{session.sessionName || "Untitled"}</p>
										<p className="text-xs text-muted-foreground">{session.module}</p>
									</div>
									<span className="text-xs text-muted-foreground">
										{formatDate(session.createdAt)}
									</span>
								</div>
							))
						) : (
							<p className="text-sm text-muted-foreground">No sessions yet</p>
						)}
					</CardContent>
				</Card>

				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{reports.length > 0 ? (
							reports.slice(0, 5).map((report) => (
								<div
									key={report.id}
									className="flex items-center justify-between rounded-lg border bg-background px-4 py-3"
								>
									<div>
										<p className="text-sm font-semibold text-foreground">{report.reportType || "Report"}</p>
										<p className="text-xs text-muted-foreground">ID: {report.id.substring(0, 8)}</p>
									</div>
									<span className="text-xs text-muted-foreground">
										{formatDate(report.createdAt)}
									</span>
								</div>
							))
						) : (
							<p className="text-sm text-muted-foreground">No reports yet</p>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
