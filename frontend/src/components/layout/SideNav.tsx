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
        "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition";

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
                        <aside className="w-64 border-r border-white/10 bg-card/80 px-3 py-4 text-card-foreground backdrop-blur-2xl">
                        <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-3 shadow-lg">
                                <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 border border-white/15 text-primary-foreground shadow-inner">
                                                <span className="text-sm font-bold">VP</span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-bold text-card-foreground">
                                                        {user?.company_name ?? "Volt-Plan"}
                                                </p>
                                                        <p className="truncate text-xs font-medium text-muted-foreground">{user?.email}</p>
                                        </div>
                                </div>
                                        <div className="mt-3 flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                                                <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                                                Workspace
                                        </p>
                                                <span className="rounded-full bg-primary/15 border border-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                                                {user?.role?.replace("_", " ") ?? "User"}
                                        </span>
                                </div>
                        </div>

                        <nav className="space-y-1.5 pl-1">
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
                                                                                ? "bg-white/10 text-card-foreground border border-white/10 shadow-soft"
                                                                                        : "text-muted-foreground hover:bg-white/5 hover:text-card-foreground border border-transparent"
                                                                )
                                                        }
                                                >
                                                        <Icon className="h-4 w-4 shrink-0" />
                                                        {link.label}
                                                </NavLink>
                                        );
                                })}
                        </nav>

                        {user?.role === "sales_rep" ? (
                                <div className="mt-6">
                                        <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-widest text-white/50">
                                                Sales Rep
                                        </p>
                                        <NavLink
                                                to="/sales-rep/training"
                                                className={({ isActive }) =>
                                                        cn(
                                                                baseLink,
                                                                isActive
                                                                        ? "bg-white/10 text-card-foreground border border-white/10 shadow-soft"
                                                                                : "text-muted-foreground hover:bg-white/5 hover:text-card-foreground border border-transparent"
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
                                                                        ? "bg-white/10 text-card-foreground border border-white/10 shadow-soft"
                                                                                : "text-muted-foreground hover:bg-white/5 hover:text-card-foreground border border-transparent"
                                                        )
                                                }
                                        >
                                                <ClipboardList className="h-4 w-4" />
                                                My Leads
                                        </NavLink>
                                </div>
                        ) : null}

                        {user?.role === "admin" ? (
                                <div className="mt-6">
                                        <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-widest text-white/50">
                                                Admin
                                        </p>
                                        <NavLink
                                                to="/admin"
                                                className={({ isActive }) =>
                                                        cn(
                                                                baseLink,
                                                                isActive
                                                                        ? "bg-white/10 text-card-foreground border border-white/10 shadow-soft"
                                                                                : "text-muted-foreground hover:bg-white/5 hover:text-card-foreground border border-transparent"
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
