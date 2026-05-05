import { ReactNode } from "react";

type PageHeaderProps = {
	title: string;
	description?: string;
	actions?: ReactNode;
};

export const PageHeader = ({ title, description, actions }: PageHeaderProps) => (
	<div className="flex flex-wrap items-center justify-between gap-4">
		<div className="space-y-1">
			<h1 className="text-2xl font-semibold text-foreground">{title}</h1>
			{description ? (
				<p className="text-sm text-muted-foreground">{description}</p>
			) : null}
		</div>
		{actions ? <div className="flex items-center gap-2">{actions}</div> : null}
	</div>
);
