import { cn } from "../../utils/cn";

type StepIndicatorProps = {
	steps: string[];
	currentStep: number;
};

export const StepIndicator = ({ steps, currentStep }: StepIndicatorProps) => (
	<div className="flex flex-wrap items-center gap-3">
		{steps.map((step, index) => {
			const isActive = index === currentStep;
			const isCompleted = index < currentStep;

			return (
				<div key={step} className="flex items-center gap-2">
					<div
						className={cn(
							"flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
							isCompleted
								? "bg-accent text-accent-foreground"
								: isActive
									? "bg-primary text-primary-foreground"
									: "bg-muted text-muted-foreground"
						)}
					>
						{index + 1}
					</div>
					<span className={cn("text-sm", isActive ? "text-foreground" : "text-muted-foreground")}>
						{step}
					</span>
					{index < steps.length - 1 ? (
						<span className="mx-2 h-px w-8 bg-border" />
					) : null}
				</div>
			);
		})}
	</div>
);
