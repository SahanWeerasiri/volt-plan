import { useEffect, useState } from "react";
import { getDashboard } from "../api/dashboard";
import type { DashboardSnapshot } from "../types/common";
import { PageHeader } from "../components/layout/PageHeader";
import { MetricCard } from "../components/shared/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { formatDate } from "../utils/formatters";
import { Link } from "react-router-dom";

export const DashboardPage = () => {
	const [data, setData] = useState<DashboardSnapshot | null>(null);

	useEffect(() => {
		getDashboard().then(setData);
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
				{data?.kpis.map((kpi) => (
					<MetricCard
						key={kpi.label}
						label={kpi.label}
						value={String(kpi.value)}
					/>
				))}
			</div>

			<div className="grid gap-6 lg:grid-cols-2">
				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent sessions</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{data?.sessions.map((session) => (
							<div
								key={session.id}
								className="flex items-center justify-between rounded-lg border bg-background px-4 py-3"
							>
								<div>
									<p className="text-sm font-semibold text-foreground">{session.sessionName}</p>
									<p className="text-xs text-muted-foreground">{session.summary}</p>
								</div>
								<span className="text-xs text-muted-foreground">
									Updated {formatDate(session.updatedAt)}
								</span>
							</div>
						))}
					</CardContent>
				</Card>

				<Card className="shadow-soft">
					<CardHeader>
						<CardTitle>Recent reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						{data?.reports.map((report) => (
							<div
								key={report.id}
								className="flex items-center justify-between rounded-lg border bg-background px-4 py-3"
							>
								<div>
									<p className="text-sm font-semibold text-foreground">{report.clientName}</p>
									<p className="text-xs text-muted-foreground">{report.reportType}</p>
								</div>
								<span className="text-xs text-muted-foreground">
									{formatDate(report.createdAt)}
								</span>
							</div>
						))}
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
