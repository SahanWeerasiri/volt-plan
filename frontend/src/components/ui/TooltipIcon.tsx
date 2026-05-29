import { Info } from "lucide-react";
import { GLOSSARY } from "../../utils/glossary";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip";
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
