// Yellow banner showing last-updated dates for dynamic ref data
// Shown when data is stale or external API fell back to cache
import { Badge } from "../ui/Badge";

type DataFreshnessBannerProps = {
	items: { label: string; value: string }[];
};

export const DataFreshnessBanner = ({ items }: DataFreshnessBannerProps) => (
	<div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground shadow-soft">
		<span className="font-medium text-foreground">Latest data refresh</span>
		{items.map((item) => (
			<Badge key={item.label} variant="secondary" className="gap-2">
				<span className="font-semibold text-foreground">{item.label}</span>
				<span>{item.value}</span>
			</Badge>
		))}
	</div>
);
