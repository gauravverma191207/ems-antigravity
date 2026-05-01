import React from 'react';
import {
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    UserPlus,
    ListTodo,
    Cake
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface NotificationItemProps {
    notification: {
        id: string;
        type: 'meeting' | 'leave_status' | 'leave_approval' | 'birthday' | 'new_member' | 'task_update';
        title: string;
        message: string;
        isRead: boolean;
        createdAt: string;
        metadata?: any;
    };
    onClick: () => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onClick }) => {
    const getIcon = () => {
        switch (notification.type) {
            case 'meeting':
                return <Calendar className="w-5 h-5 text-blue-500" />;
            case 'leave_status':
                return notification.metadata?.status === 'Approved'
                    ? <CheckCircle className="w-5 h-5 text-green-500" />
                    : <XCircle className="w-5 h-5 text-red-500" />;
            case 'leave_approval':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            case 'birthday':
                return <Cake className="w-5 h-5 text-pink-500" />;
            case 'new_member':
                return <UserPlus className="w-5 h-5 text-cyan-500" />;
            case 'task_update':
                return <ListTodo className="w-5 h-5 text-purple-500" />;
            default:
                return <Clock className="w-5 h-5 text-gray-500" />;
        }
    };

    const getBgColor = () => {
        if (notification.type === 'birthday') {
            return 'bg-gradient-to-r from-pink-50 to-yellow-50 dark:from-pink-950/30 dark:to-yellow-950/30 border-pink-200 dark:border-pink-800';
        }
        return notification.isRead
            ? 'bg-transparent hover:bg-muted/50'
            : 'bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100/50 dark:hover:bg-blue-950/30';
    };

    const getTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <div
            onClick={onClick}
            className={cn(
                "p-3 cursor-pointer transition-all duration-200 border-b border-border last:border-b-0",
                getBgColor(),
                notification.type === 'birthday' && "animate-pulse-slow"
            )}
        >
            <div className="flex gap-3">
                <div className="shrink-0 mt-0.5">
                    {getIcon()}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <h4 className={cn(
                            "text-sm font-semibold truncate",
                            notification.type === 'birthday' && "text-pink-700 dark:text-pink-300"
                        )}>
                            {notification.title}
                            {notification.type === 'birthday' && ' 🎉'}
                        </h4>
                        {!notification.isRead && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1.5" />
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {notification.message}
                    </p>
                    <span className="text-xs text-muted-foreground/70 mt-1 block">
                        {getTimeAgo(notification.createdAt)}
                    </span>
                </div>
            </div>
        </div>
    );
};
