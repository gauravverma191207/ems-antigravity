import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Search, Sun, Moon, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { Button } from '../ui/Button';
import { AvatarComponent } from '../ui/Avatar';
import { Chat } from '../../pages/Chat';
import { Kanban } from '../../pages/Kanban';
import { CalendarPage } from '../../pages/Calendar';
import { HRMSDashboard } from '../../pages/HRMSDashboard';
import { CallLogs } from '../../pages/CallLogs';
import { Dashboard } from '../../pages/Dashboard';
import { BirthdayBanner } from '../ui/BirthdayBanner';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { IncomingCallNotification } from '../chat/IncomingCallNotification';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { toast } from 'react-hot-toast';
import { PERMISSIONS, TAB_PERMISSIONS } from '../../lib/permissions';

export const AppShell: React.FC = () => {
    const { user, logout, hasPermission } = useAuth();
    const { socket } = useSocket();
    const isMobile = useIsMobile();
    const [activeTab, setActiveTab] = useState<string>(() => {
        const savedTab = localStorage.getItem('activeTab');
        return savedTab || 'dashboard';
    });
    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });
    const [incomingCall, setIncomingCall] = useState<{
        conversationId: string;
        callType: 'audio' | 'video';
        caller: { id: string; firstName: string; lastName: string; avatar?: string };
    } | null>(null);

    useEffect(() => {
        localStorage.setItem('activeTab', activeTab);
    }, [activeTab]);

    useEffect(() => {
        const requiredPermission = TAB_PERMISSIONS[activeTab];
        if (requiredPermission && !hasPermission(requiredPermission)) {
            const fallbackTab = Object.entries(TAB_PERMISSIONS).find(([, permission]) => hasPermission(permission))?.[0] || 'dashboard';
            setActiveTab(fallbackTab);
        }
    }, [activeTab, hasPermission]);

    // Listen for incoming calls
    useEffect(() => {
        if (!socket) return;

        console.log('[DEBUG] Setting up incoming_call listener on socket:', socket.id);

        const handleIncomingCall = (data: {
            conversationId: string;
            callType: 'audio' | 'video';
            caller: { id: string; firstName: string; lastName: string; avatar?: string };
        }) => {
            if (!hasPermission(PERMISSIONS.CHAT_CALL)) return;
            console.log('[DEBUG] Incoming call received:', data);
            setIncomingCall(data);
        };

        const handleCallRejected = () => {
            toast.error('Call was declined');
        };

        socket.on('incoming_call', handleIncomingCall);
        socket.on('call_rejected', handleCallRejected);

        return () => {
            socket.off('incoming_call', handleIncomingCall);
            socket.off('call_rejected', handleCallRejected);
        };
    }, [socket, hasPermission]);

    const handleAcceptCall = () => {
        if (!incomingCall) return;

        const width = 1280;
        const height = 720;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;

        window.open(
            `/call/${incomingCall.conversationId}`,
            'CallWindow',
            `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=no,status=no`
        );
        setIncomingCall(null);
    };

    const handleRejectCall = () => {
        if (!incomingCall || !socket || !user) return;

        socket.emit('call_rejected', {
            conversationId: incomingCall.conversationId,
            rejecterId: user.id
        });
        setIncomingCall(null);
    };

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    return (
        <div className="h-screen w-full flex overflow-hidden bg-background text-foreground">
            {/* Desktop Sidebar */}
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Mobile Bottom Navigation */}
            <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className={`flex-1 h-full flex flex-col relative z-0 overflow-hidden ${isMobile ? 'ml-0 pb-16' : 'ml-20'}`}>
                {/* Header */}
                <header className="h-14 md:h-16 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border shrink-0">
                    <div className="flex items-center gap-3 flex-1">
                        {/* Mobile: Avatar + Title */}
                        {isMobile ? (
                            <>
                                <AvatarComponent
                                    src={user?.avatar || ''}
                                    fallback={user?.firstName?.[0] || 'U'}
                                    className="w-8 h-8"
                                />
                                <h1 className="text-lg font-semibold text-foreground capitalize">
                                    {activeTab.replace('-', ' ')}
                                </h1>
                            </>
                        ) : (
                            <>
                                <h1 className="text-2xl font-bold text-foreground capitalize">
                                    {activeTab.replace('-', ' ')}
                                </h1>
                                {/* Desktop Search Bar */}
                                <div className="hidden md:flex items-center ml-8 w-96 relative">
                                    <Search className="absolute left-3 text-muted-foreground" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Search..."
                                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted/50 border border-border focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-2 md:gap-4">
                        {/* Theme Toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleTheme}
                            className="rounded-full h-9 w-9 md:h-10 md:w-10"
                        >
                            {isDark ? <Sun size={18} /> : <Moon size={18} />}
                        </Button>

                        {/* Notifications */}
                        {hasPermission(PERMISSIONS.NOTIFICATIONS_VIEW) && (
                            <NotificationCenter onNavigate={(tab) => {
                                const requiredPermission = TAB_PERMISSIONS[tab];
                                if (!requiredPermission || hasPermission(requiredPermission)) {
                                    setActiveTab(tab);
                                }
                            }} />
                        )}

                        {/* Desktop: User Info & Logout */}
                        {!isMobile && (
                            <div className="flex items-center gap-3 pl-4 border-l border-border">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-medium text-foreground">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{user?.role}</p>
                                </div>
                                <AvatarComponent
                                    src={user?.avatar || ''}
                                    fallback={user?.firstName?.[0] || 'U'}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={logout}
                                    className="rounded-full"
                                    title="Logout"
                                >
                                    <LogOut size={18} />
                                </Button>
                            </div>
                        )}
                    </div>
                </header>

                {/* Content Area */}
                <div className="flex-1 p-4 md:p-6 overflow-y-auto min-h-0 bg-muted/10">
                    {/* Birthday Banner - Shows on all pages */}
                    {hasPermission(PERMISSIONS.DASHBOARD_VIEW) && <BirthdayBanner />}
                    <div className="w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden">
                        {activeTab === 'dashboard' && hasPermission(PERMISSIONS.DASHBOARD_VIEW) && <Dashboard />}
                        {activeTab === 'hrms' && hasPermission(PERMISSIONS.HRMS_VIEW) && <HRMSDashboard />}
                        {activeTab === 'chat' && hasPermission(PERMISSIONS.CHAT_VIEW) && <Chat />}
                        {activeTab === 'kanban' && hasPermission(PERMISSIONS.TASKS_VIEW) && <Kanban />}
                        {activeTab === 'calendar' && hasPermission(PERMISSIONS.CALENDAR_VIEW) && <CalendarPage />}
                        {activeTab === 'call-logs' && hasPermission(PERMISSIONS.CALL_LOGS_VIEW) && <CallLogs />}
                    </div>
                </div>
            </main>

            {/* Incoming Call Notification */}
            {incomingCall && (
                <IncomingCallNotification
                    caller={incomingCall.caller}
                    callType={incomingCall.callType}
                    conversationId={incomingCall.conversationId}
                    onAccept={handleAcceptCall}
                    onReject={handleRejectCall}
                />
            )}
        </div>
    );
};
