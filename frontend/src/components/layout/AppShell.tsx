import { Outlet } from "react-router-dom";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";

export const AppShell = () => (
	<div className="min-h-screen bg-background text-foreground">
		<TopBar />
		<div className="flex">
			<SideNav />
			<main className="flex-1 bg-muted/30 px-8 py-6">
				<Outlet />
			</main>
		</div>
	</div>
);
