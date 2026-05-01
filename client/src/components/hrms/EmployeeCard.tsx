import React from 'react';
import type { User } from '../../lib/mockData';
import { AvatarComponent } from '../ui/Avatar';
import { Mail, Briefcase } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { cn } from '../../lib/utils';
import { ReportingManagerSelect } from '../users/ReportingManagerSelect';
import { useAuth } from '../../contexts/AuthContext';
import { PERMISSIONS } from '../../lib/permissions';

interface EmployeeCardProps {
    user: User & { reportingTo?: string | null };
    onUpdate?: () => void;
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ user, onUpdate }) => {
    const statusColors: Record<string, string> = {
        'Active': 'bg-green-500',
        'Offline': 'bg-gray-400',
        'In Meeting': 'bg-yellow-500',
        'On Leave': 'bg-red-500',
    };

    const { hasPermission } = useAuth();
    const canAssignManager = hasPermission(PERMISSIONS.USERS_ASSIGN_MANAGER);

    return (
        <Card className="hover:shadow-md transition-all duration-300 group">
            <CardContent className="p-4 sm:p-6 flex flex-col items-center text-center relative">
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
                    <span className={cn("w-3 h-3 rounded-full block ring-2 ring-background", statusColors[user.status || 'Offline'] || statusColors['Offline'])} title={user.status || 'Offline'} />
                </div>

                <div className="mb-3 sm:mb-4 relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <AvatarComponent
                        src={user.avatar}
                        fallback={user.firstName[0]}
                        size="lg"
                        className="w-20 h-20 sm:w-24 sm:h-24 border-4 border-background shadow-sm"
                    />
                </div>

                <h3 className="text-base sm:text-lg font-bold text-foreground mb-1">{user.firstName} {user.lastName}</h3>
                <p className="text-xs sm:text-sm text-primary font-medium mb-3 sm:mb-4">{user.role}</p>

                <div className="w-full space-y-2 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                    <div className="flex items-center justify-center gap-2">
                        <Briefcase size={14} />
                        <span className="truncate">{user.department}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <Mail size={14} />
                        <span className="truncate max-w-[150px] sm:max-w-[180px]">{user.email}</span>
                    </div>
                </div>

                {canAssignManager && (
                    <div className="w-full pt-3 sm:pt-4 border-t border-border">
                        <ReportingManagerSelect
                            employeeId={user.id}
                            currentManagerId={user.reportingTo}
                            onAssign={onUpdate}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
