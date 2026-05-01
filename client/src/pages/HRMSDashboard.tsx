import React, { useEffect, useMemo, useState } from 'react';
import { AttendanceWidget } from '../components/hrms/AttendanceWidget';
import { AttendanceLog } from '../components/hrms/AttendanceLog';
import { HolidayCalendar } from '../components/hrms/HolidayCalendar';
import { EmployeeDirectory } from './EmployeeDirectory';
import { OrgStructure } from './OrgStructure';
import { MyLeaves } from '../components/hrms/MyLeaves';
import { ManagerApprovals } from '../components/dashboard/ManagerApprovals';
import { Button } from '../components/ui/Button';
import { Users, Clock, Network, FileText, CheckSquare } from 'lucide-react';
import { cn } from '../lib/utils';

import { LeaveRequestModal } from '../components/hrms/LeaveRequestModal';
import { useAuth } from '../contexts/AuthContext';
import { PERMISSIONS } from '../lib/permissions';

type HRMSTab = 'dashboard' | 'directory' | 'org' | 'leaves' | 'approvals';

export const HRMSDashboard: React.FC = () => {
    const { hasPermission } = useAuth();
    const [activeTab, setActiveTab] = useState<HRMSTab>(() => {
        // Check if notification redirected here with a specific tab
        const savedTab = localStorage.getItem('hrmsDefaultTab');
        if (savedTab && ['dashboard', 'directory', 'org', 'leaves', 'approvals'].includes(savedTab)) {
            localStorage.removeItem('hrmsDefaultTab'); // Clear after reading
            return savedTab as HRMSTab;
        }
        return 'dashboard';
    });
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
    const tabs = useMemo(() => ([
        { id: 'dashboard' as const, label: 'Overview', icon: Clock, permission: PERMISSIONS.ATTENDANCE_VIEW },
        { id: 'directory' as const, label: 'Directory', icon: Users, permission: PERMISSIONS.USERS_VIEW },
        { id: 'org' as const, label: 'Org Structure', icon: Network, permission: PERMISSIONS.USERS_VIEW },
        { id: 'leaves' as const, label: 'My Leaves', icon: FileText, permission: PERMISSIONS.LEAVES_VIEW },
        { id: 'approvals' as const, label: 'Approvals', icon: CheckSquare, permission: PERMISSIONS.LEAVES_APPROVE },
    ]), []);
    const visibleTabs = tabs.filter((tab) => hasPermission(tab.permission));

    useEffect(() => {
        const currentTab = tabs.find((tab) => tab.id === activeTab);
        if (currentTab && !hasPermission(currentTab.permission)) {
            setActiveTab(visibleTabs[0]?.id || 'dashboard');
        }
    }, [activeTab, hasPermission, tabs, visibleTabs]);

    return (
        <div className="h-full flex flex-col space-y-6 p-6 overflow-hidden">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-foreground">HR Management</h1>
                <div className="flex items-center gap-4">
                    <div className="flex bg-muted/50 p-1 rounded-lg border border-border">
                        {visibleTabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <Button
                                    key={tab.id}
                                    variant={activeTab === tab.id ? 'secondary' : 'ghost'}
                                    size="sm"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn("gap-2", activeTab === tab.id && "bg-background shadow-sm")}
                                >
                                    <Icon size={16} /> {tab.label}
                                </Button>
                            );
                        })}
                    </div>
                    {hasPermission(PERMISSIONS.LEAVES_CREATE) && (
                        <Button onClick={() => setIsLeaveModalOpen(true)}>
                            Request Leave
                        </Button>
                    )}
                </div>
            </div>

            {hasPermission(PERMISSIONS.LEAVES_CREATE) && (
                <LeaveRequestModal
                    isOpen={isLeaveModalOpen}
                    onClose={() => setIsLeaveModalOpen(false)}
                    onSuccess={() => activeTab === 'leaves' && setActiveTab('leaves')}
                />
            )}

            <div className="flex-1 overflow-hidden">
                {activeTab === 'dashboard' && hasPermission(PERMISSIONS.ATTENDANCE_VIEW) && (
                    <div className="h-full overflow-y-auto space-y-6 pr-2">
                        <AttendanceWidget />
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <AttendanceLog />
                            </div>
                            <div>
                                <HolidayCalendar />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'directory' && hasPermission(PERMISSIONS.USERS_VIEW) && (
                    <div className="h-full overflow-hidden">
                        <EmployeeDirectory />
                    </div>
                )}

                {activeTab === 'org' && hasPermission(PERMISSIONS.USERS_VIEW) && (
                    <div className="h-full overflow-hidden">
                        <OrgStructure />
                    </div>
                )}

                {activeTab === 'leaves' && hasPermission(PERMISSIONS.LEAVES_VIEW) && (
                    <div className="h-full overflow-y-auto">
                        <MyLeaves />
                    </div>
                )}

                {activeTab === 'approvals' && hasPermission(PERMISSIONS.LEAVES_APPROVE) && (
                    <div className="h-full overflow-y-auto">
                        <ManagerApprovals />
                    </div>
                )}
            </div>
        </div>
    );
};
