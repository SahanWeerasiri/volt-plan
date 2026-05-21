import { Bell, LogOut, Settings2, UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useAsgardioAuth } from "../../context/AsgardioAuthContext";

export const TopBar = () => {
	const { user } = useAuthStore();
	const { logout } = useAsgardioAuth();
	const navigate = useNavigate();

	const handleLogout = async () => {
		logout();
	};

	return (
		<header className="flex items-center justify-between border-b bg-card px-6 py-4">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
					<span className="text-sm font-semibold">JKH</span>
				</div>
				<div>
					<p className="text-sm font-semibold text-foreground">Volt-Plan Suite</p>
					<p className="text-xs text-muted-foreground">B2B Electrification Platform</p>
				</div>
			</div>

			<div className="flex items-center gap-3">
				<Button variant="outline" size="icon">
					<Bell className="h-4 w-4" />
				</Button>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="outline" className="gap-2">
							<UserCircle className="h-4 w-4" />
							<span>{user?.contact_name ?? "User"}</span>
							<Badge variant="secondary" className="capitalize">
								{user?.role.replace("_", " ")}
							</Badge>
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-48">
						<DropdownMenuItem onSelect={() => navigate("/profile")} className="gap-2">
							<UserCircle className="h-4 w-4" />
							Profile
						</DropdownMenuItem>
						<DropdownMenuItem onSelect={() => navigate("/account/settings")} className="gap-2">
							<Settings2 className="h-4 w-4" />
							Account Settings
						</DropdownMenuItem>
						<DropdownMenuItem onClick={handleLogout} className="gap-2">
							<LogOut className="h-4 w-4" />
							Sign out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</header>
	);
};
