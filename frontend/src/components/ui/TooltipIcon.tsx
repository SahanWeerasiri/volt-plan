import { Info } from "lucide-react";
import { GLOSSARY } from "../../utils/glossary";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { cn } from "../../utils/cn";

type TooltipIconProps = {
	term: keyof typeof GLOSSARY;
	className?: string;
};

export const TooltipIcon = ({ term, className }: TooltipIconProps) => (
	<Tooltip>
		<TooltipTrigger asChild>
			<span
				className={cn(
					"inline-flex h-6 w-6 items-center justify-center rounded-full border bg-background text-muted-foreground transition hover:text-foreground",
					className
				)}
			>
				<Info className="h-3.5 w-3.5" />
			</span>
		</TooltipTrigger>
		<TooltipContent>{GLOSSARY[term]}</TooltipContent>
	</Tooltip>
);
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { GLOSSARY } from "../../utils/glossary";

type TooltipIconProps = {
	term: keyof typeof GLOSSARY;
};

export const TooltipIcon = ({ term }: TooltipIconProps) => {
	const content = GLOSSARY[term] ?? "";

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					type="button"
					className="inline-flex items-center justify-center rounded-full border border-border bg-background p-1 text-muted-foreground shadow-soft transition hover:text-foreground"
				>
					<Info className="h-3.5 w-3.5" />
				</button>
			</TooltipTrigger>
			<TooltipContent className="max-w-xs text-sm">{content}</TooltipContent>
		</Tooltip>
	);
};
