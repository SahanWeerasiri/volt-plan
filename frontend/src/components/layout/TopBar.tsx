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
                <header className="flex items-center justify-between border-b border-white/10 bg-card/80 px-6 py-4 text-card-foreground backdrop-blur-2xl">
                        <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-primary/20 text-primary-foreground shadow-inner">
                                        <span className="text-sm font-bold">VP</span>
                                </div>
                                <div>
                                        <p className="text-sm font-bold tracking-tight text-card-foreground">Volt-Plan Suite</p>
                                        <p className="text-xs font-medium text-muted-foreground">B2B Electrification Platform</p>
                                </div>
                        </div>

                        <div className="flex items-center gap-3">
                                <Button variant="outline" size="icon" className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur-md">
                                        <Bell className="h-4 w-4" />
                                </Button>
                                <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                                <Button variant="outline" className="gap-2 border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur-md">
                                                        <UserCircle className="h-4 w-4 text-primary" />
                                                        <span className="font-semibold">{user?.contact_name ?? "User"}</span>
                                                        <Badge variant="secondary" className="capitalize bg-white/10 text-card-foreground hover:bg-white/15 border border-white/10">
                                                                {user?.role.replace("_", " ")}
                                                        </Badge>
                                                </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-48 bg-popover/95 backdrop-blur-xl text-popover-foreground border-white/10 shadow-2xl">
                                                <DropdownMenuItem onSelect={() => navigate("/profile")} className="gap-2 focus:bg-white/10 focus:text-popover-foreground cursor-pointer font-medium">
                                                        <UserCircle className="h-4 w-4" />
                                                        Profile
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onSelect={() => navigate("/account/settings")} className="gap-2 focus:bg-white/10 focus:text-popover-foreground cursor-pointer font-medium">
                                                        <Settings2 className="h-4 w-4" />
                                                        Account Settings
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={handleLogout} className="gap-2 text-destructive focus:bg-destructive/20 focus:text-destructive cursor-pointer font-medium">
                                                        <LogOut className="h-4 w-4" />
                                                        Sign out
                                                </DropdownMenuItem>
                                        </DropdownMenuContent>
                                </DropdownMenu>
                        </div>
                </header>
        );
};
