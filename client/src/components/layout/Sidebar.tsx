import React from 'react';
import {
    LayoutDashboard,
    MessageSquare,
    Calendar,
    KanbanSquare,
    Users,
    Phone,
    Settings,
    Shield,
    LogOut
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/Tooltip';
import { PERMISSIONS, TAB_PERMISSIONS } from '../../lib/permissions';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, permission: TAB_PERMISSIONS.dashboard },
    { id: 'chat', label: 'Chat', icon: MessageSquare, permission: TAB_PERMISSIONS.chat },
    { id: 'calendar', label: 'Calendar', icon: Calendar, permission: TAB_PERMISSIONS.calendar },
    { id: 'kanban', label: 'Tasks', icon: KanbanSquare, permission: TAB_PERMISSIONS.kanban },
    { id: 'call-logs', label: 'Call Logs', icon: Phone, permission: TAB_PERMISSIONS['call-logs'] },
    { id: 'hrms', label: 'HR Management', icon: Users, permission: TAB_PERMISSIONS.hrms },
    { id: 'settings', label: 'Settings', icon: Settings, permission: TAB_PERMISSIONS.settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
    const { hasPermission, logout } = useAuth();
    const navigate = useNavigate();

    const canOpenAdmin = hasPermission(PERMISSIONS.ADMIN_VIEW);
    const visibleMenuItems = menuItems.filter((item) => hasPermission(item.permission));

    return (
        <TooltipProvider delayDuration={100}>
            <div
                className={cn(
                    "h-screen fixed left-0 top-0 z-50 flex flex-col",
                    "bg-card border-r border-border",
                    "w-20 hidden md:flex" // Hide on mobile
                )}
            >
                {/* Logo / Brand */}
                <div className="h-16 flex items-center justify-center border-b border-border">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm cursor-pointer">
                                <span className="font-bold text-xl">E</span>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>EMS Pro</p>
                        </TooltipContent>
                    </Tooltip>
                </div>

                {/* Menu Items */}
                <div className="flex-1 py-6 flex flex-col gap-2 px-3">
                    {/* Admin Panel Link - Only for Admin users */}
                    {canOpenAdmin && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="w-full justify-center h-12 px-0 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 border border-amber-500/20"
                                    onClick={() => navigate('/admin')}
                                >
                                    <Shield size={20} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p>Admin Panel</p>
                            </TooltipContent>
                        </Tooltip>
                    )}

                    {visibleMenuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;

                        return (
                            <Tooltip key={item.id}>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant={isActive ? "secondary" : "ghost"}
                                        className={cn(
                                            "w-full justify-center h-12 px-0 relative",
                                            isActive
                                                ? "bg-secondary text-secondary-foreground shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] dark:shadow-[0_0_20px_-5px_rgba(255,255,255,0.1)]"
                                                : "text-muted-foreground hover:text-foreground"
                                        )}
                                        onClick={() => setActiveTab(item.id)}
                                    >
                                        {isActive && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50 rounded-md" />
                                        )}
                                        <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="right">
                                    <p>{item.label}</p>
                                </TooltipContent>
                            </Tooltip>
                        );
                    })}
                </div>

                {/* User Profile / Logout */}
                <div className="p-3 border-t border-border">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                className="w-full justify-center h-12 px-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                onClick={logout}
                            >
                                <LogOut size={24} />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>Logout</p>
                        </TooltipContent>
                    </Tooltip>
                </div>
            </div>
        </TooltipProvider>
    );
};
