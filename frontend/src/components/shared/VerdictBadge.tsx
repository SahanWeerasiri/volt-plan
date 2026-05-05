// Large FEASIBLE / MARGINAL / NOT FEASIBLE badge with colour coding
export {};
import { Badge } from "../ui/Badge";
import { cn } from "../../utils/cn";

type VerdictBadgeProps = {
	verdict: "FEASIBLE" | "MARGINAL" | "NOT FEASIBLE";
};

const verdictStyles: Record<VerdictBadgeProps["verdict"], string> = {
	FEASIBLE: "bg-success/10 text-success border-success/30",
	MARGINAL: "bg-warning/10 text-warning border-warning/30",
	"NOT FEASIBLE": "bg-destructive/10 text-destructive border-destructive/30",
};

export const VerdictBadge = ({ verdict }: VerdictBadgeProps) => (
	<Badge className={cn("border", verdictStyles[verdict])}>{verdict}</Badge>
);
