// SDG icon badges: SDG 7, SDG 11, SDG 13
import { Badge } from "../ui/Badge";

const badges = [
	{ label: "SDG 7", description: "Clean Energy" },
	{ label: "SDG 11", description: "Sustainable Cities" },
	{ label: "SDG 13", description: "Climate Action" },
];

export const SDGBadges = () => (
	<div className="flex flex-wrap gap-3">
		{badges.map((badge) => (
			<Badge key={badge.label} variant="secondary" className="gap-2">
				<span className="font-semibold text-foreground">{badge.label}</span>
				<span className="text-muted-foreground">{badge.description}</span>
			</Badge>
		))}
	</div>
);
