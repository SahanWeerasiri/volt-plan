// Navigation links: Dashboard, TCO Engine, Route Simulator, ESG Reporter, Fleet Matchmaker
// Active state highlighting
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import {
	BarChart3,
	FileText,
	Leaf,
	MapPin,
	UserCircle,
	Target,
	Users,
	Settings,
	UserCog,
	ClipboardList,
	GraduationCap,
} from "lucide-react";
import { cn } from "../../utils/cn";

const baseLink =
	"flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition";

const navLinks = [
	{ to: "/dashboard", label: "Dashboard", icon: BarChart3 },
	{ to: "/modules/tco", label: "TCO Engine", icon: Target },
	{ to: "/modules/simulator", label: "Route Simulator", icon: MapPin },
	{ to: "/modules/esg", label: "ESG Reporter", icon: Leaf },
	{ to: "/modules/matchmaker", label: "Fleet Matchmaker", icon: Users },
	{ to: "/profile", label: "Profile", icon: UserCircle },
	{ to: "/account/settings", label: "Account Settings", icon: UserCog },
	{ to: "/reports", label: "Reports", icon: FileText },
];

export const SideNav = () => {
	const { user } = useAuthStore();

	return (
		<aside className="w-64 border-r bg-background px-4 py-6">
			<div className="mb-6 rounded-xl bg-secondary p-4 text-sm">
				<p className="text-xs uppercase text-muted-foreground">Account</p>
				<p className="mt-1 font-semibold text-foreground">{user?.company_name}</p>
				<p className="text-xs text-muted-foreground">{user?.email}</p>
			</div>

			<nav className="space-y-1">
				{navLinks.map((link) => {
					const Icon = link.icon;
					return (
						<NavLink
							key={link.to}
							to={link.to}
							className={({ isActive }) =>
								cn(
									baseLink,
									isActive
										? "bg-primary text-primary-foreground shadow-soft"
										: "text-muted-foreground hover:bg-muted hover:text-foreground"
								)
							}
						>
							<Icon className="h-4 w-4" />
							{link.label}
						</NavLink>
					);
				})}
			</nav>

			{user?.role === "sales_rep" ? (
				<div className="mt-8">
					<p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
						Sales Rep
					</p>
					<NavLink
						to="/sales-rep/training"
						className={({ isActive }) =>
							cn(
								baseLink,
								isActive
									? "bg-primary text-primary-foreground shadow-soft"
									: "text-muted-foreground hover:bg-muted hover:text-foreground"
							)
						}
					>
						<GraduationCap className="h-4 w-4" />
						Training
					</NavLink>
					<NavLink
						to="/sales-rep/leads"
						className={({ isActive }) =>
							cn(
								baseLink,
								isActive
									? "bg-primary text-primary-foreground shadow-soft"
									: "text-muted-foreground hover:bg-muted hover:text-foreground"
							)
						}
					>
						<ClipboardList className="h-4 w-4" />
						My Leads
					</NavLink>
				</div>
			) : null}

			{user?.role === "admin" ? (
				<div className="mt-8">
					<p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
						Admin
					</p>
					<NavLink
						to="/admin"
						className={({ isActive }) =>
							cn(
								baseLink,
								isActive
									? "bg-primary text-primary-foreground shadow-soft"
									: "text-muted-foreground hover:bg-muted hover:text-foreground"
							)
						}
					>
						<Settings className="h-4 w-4" />
						Admin Panel
					</NavLink>
				</div>
			) : null}
		</aside>
	);
};
