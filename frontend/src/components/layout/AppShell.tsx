import { Outlet } from "react-router-dom";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";

export const AppShell = () => (
	<div className="relative min-h-screen overflow-hidden bg-background text-foreground">
		{/* FIXED BACKGROUND MATCHING LANDING PAGE */}
		<div className="fixed inset-0 z-0">
			<img 
				src="/landing/hero-frames/frame-040.jpg" 
				alt="Dashboard Background" 
				className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity" 
			/>
			<div className="absolute inset-0 bg-gradient-to-br from-background/96 via-background/92 to-card/90 mix-blend-multiply" />
			<div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem]" />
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
