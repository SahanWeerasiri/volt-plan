import { Card, CardContent } from "../ui/Card";
import { cn } from "../../utils/cn";

type MetricCardProps = {
	label: string;
	value: string;
	helper?: string;
	variant?: "default" | "success" | "warning" | "danger";
};

const variantClasses: Record<NonNullable<MetricCardProps["variant"]>, string> = {
	default: "text-foreground",
	success: "text-success",
	warning: "text-warning",
	danger: "text-destructive",
};

export const MetricCard = ({
	label,
	value,
	helper,
	variant = "default",
}: MetricCardProps) => (
	<Card className="shadow-soft">
		<CardContent className="space-y-2 p-5">
			<p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
				{label}
			</p>
			<p className={cn("text-2xl font-semibold", variantClasses[variant])}>{value}</p>
			{helper ? <p className="text-sm text-muted-foreground">{helper}</p> : null}
		</CardContent>
	</Card>
);
