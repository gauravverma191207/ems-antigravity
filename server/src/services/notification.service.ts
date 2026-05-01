import { db } from '../db';
import { notifications } from '../db/schema/notifications';
import { eq, and, desc } from 'drizzle-orm';

export type NotificationType = 'meeting' | 'leave_status' | 'leave_approval' | 'birthday' | 'new_member' | 'task_update';

interface NotificationMetadata {
    // Meeting
    meetingId?: string;
    title?: string;
    startTime?: string;
    endTime?: string;
    // Leave
    leaveId?: string;
    leaveType?: string;
    startDate?: string;
    endDate?: string;
    managerNotes?: string;
    status?: string;
    // Task
    taskId?: string;
    taskTitle?: string;
    updateType?: string;
    changes?: any;
    // User
    employeeId?: string;
    employeeName?: string;
    role?: string;
    department?: string;
    // Birthday
    celebrationEmoji?: string;
}

export class NotificationService {
    /**
     * Create a new notification
     */
    static async createNotification(
        userId: string,
        type: NotificationType,
        title: string,
        message: string,
        metadata?: NotificationMetadata
    ) {
        try {
            const [notification] = await db.insert(notifications).values({
                userId,
                type,
                title,
                message,
                metadata: metadata || {},
                isRead: false
            }).returning();

            return notification;
        } catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }

    /**
     * Get notifications for a user
     */
    static async getNotifications(userId: string, limit: number = 50, unreadOnly: boolean = false) {
        try {
            let query = db.select()
                .from(notifications)
                .where(eq(notifications.userId, userId))
                .orderBy(desc(notifications.createdAt))
                .limit(limit);

            if (unreadOnly) {
                query = db.select()
                    .from(notifications)
                    .where(and(
                        eq(notifications.userId, userId),
                        eq(notifications.isRead, false)
                    ))
                    .orderBy(desc(notifications.createdAt))
                    .limit(limit);
            }

            return await query;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    }

    /**
     * Get unread notification count
     */
    static async getUnreadCount(userId: string): Promise<number> {
        try {
            const unreadNotifications = await db.select()
                .from(notifications)
                .where(and(
                    eq(notifications.userId, userId),
                    eq(notifications.isRead, false)
                ));

            return unreadNotifications.length;
        } catch (error) {
            console.error('Error getting unread count:', error);
            throw error;
        }
    }

    /**
     * Mark notification as read
     */
    static async markAsRead(notificationId: string, userId: string) {
        try {
            const [updated] = await db.update(notifications)
                .set({ isRead: true })
                .where(and(
                    eq(notifications.id, notificationId),
                    eq(notifications.userId, userId)
                ))
                .returning();

            return updated;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }

    /**
     * Mark all notifications as read for a user
     */
    static async markAllAsRead(userId: string) {
        try {
            await db.update(notifications)
                .set({ isRead: true })
                .where(and(
                    eq(notifications.userId, userId),
                    eq(notifications.isRead, false)
                ));

            return true;
        } catch (error) {
            console.error('Error marking all as read:', error);
            throw error;
        }
    }

    /**
     * Delete a notification
     */
    static async deleteNotification(notificationId: string, userId: string) {
        try {
            await db.delete(notifications)
                .where(and(
                    eq(notifications.id, notificationId),
                    eq(notifications.userId, userId)
                ));

            return true;
        } catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    }
}
