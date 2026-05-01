import React from 'react';
import {
    Bell,
    MessageSquare,
    Calendar,
    Phone,
    FileText,
    MoreHorizontal,
    KanbanSquare,
    Users,
    Settings,
    Shield,
    LogOut,
    X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { PERMISSIONS, TAB_PERMISSIONS } from '../../lib/permissions';

interface MobileNavProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const primaryNavItems = [
    { id: 'dashboard', label: 'Activity', icon: Bell, permission: TAB_PERMISSIONS.dashboard },
    { id: 'chat', label: 'Chat', icon: MessageSquare, badge: 5, permission: TAB_PERMISSIONS.chat },
    { id: 'calendar', label: 'Calendar', icon: Calendar, permission: TAB_PERMISSIONS.calendar },
    { id: 'call-logs', label: 'Calls', icon: Phone, permission: TAB_PERMISSIONS['call-logs'] },
    { id: 'files', label: 'Files', icon: FileText, permission: PERMISSIONS.UPLOADS_CREATE },
];

const moreMenuItems = [
    { id: 'kanban', label: 'Tasks', icon: KanbanSquare, permission: TAB_PERMISSIONS.kanban },
    { id: 'hrms', label: 'HR Management', icon: Users, permission: TAB_PERMISSIONS.hrms },
    { id: 'settings', label: 'Settings', icon: Settings, permission: TAB_PERMISSIONS.settings },
];

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab }) => {
    const [showMore, setShowMore] = useState(false);
    const { logout, hasPermission } = useAuth();
    const navigate = useNavigate();

    const canOpenAdmin = hasPermission(PERMISSIONS.ADMIN_VIEW);
    const visiblePrimaryItems = primaryNavItems.filter((item) => hasPermission(item.permission));
    const visibleMoreItems = moreMenuItems.filter((item) => hasPermission(item.permission));

    const handleTabClick = (id: string) => {
        setActiveTab(id);
        setShowMore(false);
    };

    return (
        <>
            {/* More Menu Overlay */}
            {showMore && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={() => setShowMore(false)}
                />
            )}

            {/* More Menu Sheet */}
            <div
                className={cn(
                    "fixed bottom-16 left-0 right-0 bg-card border-t border-border rounded-t-2xl z-50 transition-transform duration-300 md:hidden",
                    showMore ? "translate-y-0" : "translate-y-full"
                )}
            >
                <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold">More Options</h3>
                        <button
                            onClick={() => setShowMore(false)}
                            className="p-2 rounded-full hover:bg-muted"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Admin Panel */}
                    {canOpenAdmin && (
                        <button
                            onClick={() => navigate('/admin')}
                            className="w-full flex items-center gap-4 p-3 rounded-lg text-amber-500 hover:bg-amber-500/10"
                        >
                            <Shield size={20} />
                            <span className="font-medium">Admin Panel</span>
                        </button>
                    )}

                    {visibleMoreItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;

                        return (
                            <button
                                key={item.id}
                                onClick={() => handleTabClick(item.id)}
                                className={cn(
                                    "w-full flex items-center gap-4 p-3 rounded-lg transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.label}</span>
                            </button>
                        );
                    })}

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-4 p-3 rounded-lg text-destructive hover:bg-destructive/10"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>

            {/* Bottom Navigation Bar */}
            <nav className="fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border flex items-center justify-around z-50 md:hidden">
                {visiblePrimaryItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => handleTabClick(item.id)}
                            className={cn(
                                "flex flex-col items-center gap-1 p-2 relative",
                                isActive ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            <div className="relative">
                                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                {item.badge && (
                                    <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center">
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </button>
                    );
                })}

                {/* More Button */}
                <button
                    onClick={() => setShowMore(!showMore)}
                    className={cn(
                        "flex flex-col items-center gap-1 p-2",
                        showMore ? "text-primary" : "text-muted-foreground"
                    )}
                >
                    <MoreHorizontal size={22} />
                    <span className="text-[10px] font-medium">More</span>
                </button>
            </nav>
        </>
    );
};
