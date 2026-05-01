import React from 'react';
import { Card } from '../ui/Card';
import { AvatarComponent } from '../ui/Avatar';

interface AbsentUser {
    id: string;
    name: string;
    avatar?: string;
    type: 'LEAVE' | 'WFH';
    status: 'APPROVED';
}

// Mock data - in a real app this would come from props or API
const ABSENT_USERS: AbsentUser[] = [
    { id: '1', name: 'Sarah Wilson', type: 'WFH', status: 'APPROVED' },
    { id: '2', name: 'Mike Chen', type: 'LEAVE', status: 'APPROVED' },
    { id: '3', name: 'Emma Davis', type: 'WFH', status: 'APPROVED' },
];

export const OnLeaveToday: React.FC = () => {
    return (
        <Card className="p-6 h-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-foreground">On Leave / WFH Today</h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                    {ABSENT_USERS.length} Active
                </span>
            </div>

            {ABSENT_USERS.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                    <p className="text-sm">Everyone is in the office today!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {ABSENT_USERS.map((user) => (
                        <div key={user.id} className="flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <AvatarComponent
                                    src={user.avatar}
                                    fallback={user.name[0]}
                                    className="h-10 w-10 border-2 border-background"
                                />
                                <div>
                                    <p className="text-sm font-medium text-foreground">{user.name}</p>
                                    <p className="text-xs text-muted-foreground">Full Day</p>
                                </div>
                            </div>
                            <span className={`
                                text-[10px] font-bold px-2 py-1 rounded-full border
                                ${user.type === 'WFH'
                                    ? 'bg-primary/10 text-primary border-primary/20'
                                    : 'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-950/20 dark:text-pink-400 dark:border-pink-900/30'}
                            `}>
                                {user.type === 'WFH' ? 'Working from Home' : 'On Leave'}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            <button className="w-full mt-6 text-xs text-muted-foreground hover:text-primary transition-colors text-center">
                View Attendance Report
            </button>
        </Card>
    );
};
