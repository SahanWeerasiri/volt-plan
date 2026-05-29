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
                <header className="flex items-center justify-between border-b border-white/10 bg-background/50 px-6 py-4 text-white backdrop-blur-xl">
                        <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
                                        <span className="text-sm font-semibold">JKH</span>
                                </div>
                                <div>
                                        <p className="text-sm font-semibold text-white">Volt-Plan Suite</p>
                                        <p className="text-xs text-slate-300">B2B Electrification Platform</p>
                                </div>
                        </div>

                        <div className="flex items-center gap-3">
                                <Button variant="outline" size="icon" className="border-white/20 hover:bg-white/10 hover:text-white bg-transparent text-white">
                                        <Bell className="h-4 w-4" />
                                </Button>
                                <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                                <Button variant="outline" className="gap-2 border-white/20 hover:bg-white/10 hover:text-white bg-transparent text-white">
                                                        <UserCircle className="h-4 w-4" />
                                                        <span>{user?.contact_name ?? "User"}</span>
                                                        <Badge variant="secondary" className="capitalize bg-secondary text-white hover:bg-secondary">
                                                                {user?.role.replace("_", " ")}
                                                        </Badge>
                                                </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-48 bg-card text-card-foreground border-white/10">
                                                <DropdownMenuItem onSelect={() => navigate("/profile")} className="gap-2 focus:bg-white/10 focus:text-white">
                                                        <UserCircle className="h-4 w-4" />
                                                        Profile
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onSelect={() => navigate("/account/settings")} className="gap-2 focus:bg-white/10 focus:text-white">
                                                        <Settings2 className="h-4 w-4" />
                                                        Account Settings
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={handleLogout} className="gap-2 text-destructive focus:bg-destructive/20 focus:text-destructive">
                                                        <LogOut className="h-4 w-4" />
                                                        Sign out
                                                </DropdownMenuItem>
                                        </DropdownMenuContent>
                                </DropdownMenu>
                        </div>
                </header>
        );
};
