import { Outlet } from "react-router-dom";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";

export const AppShell = () => (
	<div className="relative min-h-screen bg-background text-foreground overflow-hidden">
		{/* Dynamic mesh gradient background to make glass effects pop */}
		<div className="fixed inset-0 z-0 opacity-40">
			<div className="absolute top-[-10%] sm:top-[-20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-primary/40 blur-[100px]" />
			<div className="absolute bottom-[-10%] sm:bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-cyan-500/20 blur-[120px]" />
			<div className="absolute top-[20%] right-[20%] h-[400px] w-[400px] rounded-full bg-blue-600/20 blur-[100px]" />
			<div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
		</div>
		
		<div className="relative z-10 flex flex-col h-screen">
			<TopBar />
			<div className="flex flex-1 overflow-hidden">
				<SideNav />
				<main className="flex-1 overflow-y-auto bg-transparent px-6 sm:px-8 py-6">
					<Outlet />
				</main>
			</div>
		</div>
	</div>
);
