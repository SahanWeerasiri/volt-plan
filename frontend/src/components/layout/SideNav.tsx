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
                <aside className="w-64 border-r border-white/10 bg-white/5 backdrop-blur-xl px-3 py-4 text-white">
                        <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-3 shadow-soft">
                                <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                                                <span className="text-sm font-semibold">VP</span>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-white">
                                                        {user?.company_name ?? "Volt-Plan"}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                                        </div>
                                </div>
                                <div className="mt-3 flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-400">
                                                Workspace
                                        </p>
                                        <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold text-cyan-50">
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
                                                                               ? "bg-primary text-white shadow-soft"
                                                                               : "text-slate-300 hover:bg-secondary hover:text-white"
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
                                        <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                                                Sales Rep
                                        </p>
                                        <NavLink
                                                to="/sales-rep/training"
                                                className={({ isActive }) =>
                                                        cn(
                                                                baseLink,
                                                                isActive
                                                                        ? "bg-primary text-white shadow-soft"
                                                                        : "text-slate-300 hover:bg-secondary hover:text-white"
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
                                                                        ? "bg-primary text-white shadow-soft"
                                                                        : "text-slate-300 hover:bg-secondary hover:text-white"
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
                                        <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                                                Admin
                                        </p>
                                        <NavLink
                                                to="/admin"
                                                className={({ isActive }) =>
                                                        cn(
                                                                baseLink,
                                                                isActive
                                                                        ? "bg-primary text-white shadow-soft"
                                                                        : "text-slate-300 hover:bg-secondary hover:text-white"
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
