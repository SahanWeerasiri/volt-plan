import { Card, CardContent } from "../ui/Card";
import { cn } from "../../utils/cn";

type MetricCardProps = {
	label: string;
	value: string | number | React.ReactNode;
	helper?: string;
	variant?: "default" | "success" | "warning" | "danger";
	currencyTop?: string | null;
};

const variantClasses: Record<NonNullable<MetricCardProps["variant"]>, string> = {
	default: "text-white",
	success: "text-success drop-shadow-sm",
	warning: "text-warning drop-shadow-sm",
	danger: "text-destructive drop-shadow-sm",
};

export const MetricCard = ({
	label,
	value,
	helper,
	variant = "default",
	currencyTop = null,
}: MetricCardProps) => (
	<Card className="shadow-soft h-full">
		<CardContent className="flex flex-col justify-center space-y-2 p-5">
			<p className="text-sm font-semibold uppercase tracking-wide text-white">
				{label}
			</p>
			{currencyTop ? (
				<p className={cn("text-xl sm:text-2xl font-extrabold leading-tight max-w-full truncate flex items-baseline gap-2", variantClasses[variant])} title={String(value)}>
					<span>{currencyTop}</span>
					<span>{value}</span>
				</p>
			) : (
				<p className={cn("text-xl sm:text-2xl font-extrabold leading-tight max-w-full truncate", variantClasses[variant])} title={String(value)}>{value}</p>
			)}
			{helper ? <p className="text-sm text-slate-300">{helper}</p> : null}
		</CardContent>
	</Card>
);
