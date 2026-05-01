import React, { useEffect, useState, useRef } from 'react';
import { Bell } from 'lucide-react';
import { NotificationItem } from './NotificationItem';
import apiClient from '../../lib/api';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface Notification {
    id: string;
    type: 'meeting' | 'leave_status' | 'leave_approval' | 'birthday' | 'new_member' | 'task_update';
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
    metadata?: any;
}

interface NotificationCenterProps {
    className?: string;
    onNavigate?: (tab: string) => void; // Callback to change active tab in AppShell
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ className, onNavigate }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchUnreadCount();

        // Fetch notifications when dropdown opens
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen]);

    useEffect(() => {
        // Close dropdown when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const fetchUnreadCount = async () => {
        try {
            const response = await apiClient.get('/notifications/unread-count');
            setUnreadCount(response.data.count);
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
        }
    };

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/notifications?limit=20');
            setNotifications(response.data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationClick = async (notification: Notification) => {
        // Mark as read
        if (!notification.isRead) {
            try {
                await apiClient.patch(`/notifications/${notification.id}/read`);

                // Update local state
                setNotifications(prev =>
                    prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n)
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
            } catch (error) {
                console.error('Failed to mark notification as read:', error);
            }
        }

        // Navigate based on notification type
        setIsOpen(false); // Close dropdown first

        switch (notification.type) {
            case 'meeting':
                // Navigate to calendar page
                if (onNavigate) onNavigate('calendar');
                // Store meeting ID for highlighting
                if (notification.metadata?.meetingId) {
                    localStorage.setItem('highlightMeetingId', notification.metadata.meetingId);
                }
                break;

            case 'leave_status':
                // Employee received approval/rejection - go to My Leaves tab
                localStorage.setItem('hrmsDefaultTab', 'leaves');
                if (notification.metadata?.leaveId) {
                    localStorage.setItem('highlightLeaveId', notification.metadata.leaveId);
                }
                if (onNavigate) onNavigate('hrms');
                break;

            case 'leave_approval':
                // Manager received pending request - go to Approvals tab
                localStorage.setItem('hrmsDefaultTab', 'approvals');
                if (notification.metadata?.leaveId) {
                    localStorage.setItem('highlightLeaveId', notification.metadata.leaveId);
                }
                if (onNavigate) onNavigate('hrms');
                break;

            case 'task_update':
                // Navigate to kanban and highlight task
                if (notification.metadata?.taskId) {
                    localStorage.setItem('highlightTaskId', notification.metadata.taskId);
                }
                if (onNavigate) onNavigate('kanban');
                break;

            case 'new_member':
                // Navigate to employee directory
                localStorage.setItem('hrmsDefaultTab', 'directory');
                if (notification.metadata?.employeeId) {
                    localStorage.setItem('highlightUserId', notification.metadata.employeeId);
                }
                if (onNavigate) onNavigate('hrms');
                break;

            case 'birthday':
                // Navigate to dashboard
                if (onNavigate) onNavigate('dashboard');
                break;

            default:
                // Default to dashboard
                if (onNavigate) onNavigate('dashboard');
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await apiClient.patch('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    return (
        <div className={cn("relative", className)} ref={dropdownRef}>
            {/* Bell Icon Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-full hover:bg-muted transition-colors"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                    {/* Header */}
                    <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                        <h3 className="font-semibold text-foreground">Notifications</h3>
                        {unreadCount > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleMarkAllAsRead}
                                className="text-xs h-7"
                            >
                                Mark all as read
                            </Button>
                        )}
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-[500px] overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center text-muted-foreground">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                                <p className="mt-2 text-sm">Loading...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground">
                                <Bell className="w-12 h-12 mx-auto mb-2 opacity-30" />
                                <p className="text-sm">No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onClick={() => handleNotificationClick(notification)}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
