import { Injectable, Inject } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { notifications } from '../db/schema/notifications';
import { eq, and, desc } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';

export type NotificationType = 'meeting' | 'leave_status' | 'leave_approval' | 'birthday' | 'new_member' | 'task_update';

export interface NotificationMetadata {
    meetingId?: string;
    title?: string;
    startTime?: string;
    endTime?: string;
    leaveId?: string;
    leaveType?: string;
    startDate?: string;
    endDate?: string;
    managerNotes?: string;
    status?: string;
    taskId?: string;
    taskTitle?: string;
    updateType?: string;
    changes?: any;
    employeeId?: string;
    employeeName?: string;
    role?: string;
    department?: string;
    celebrationEmoji?: string;
}

@Injectable()
export class NotificationsService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
    ) { }

    async createNotification(
        userId: string,
        type: NotificationType,
        title: string,
        message: string,
        metadata?: NotificationMetadata
    ) {
        const [notification] = await this.db.insert(notifications).values({
            userId,
            type,
            title,
            message,
            metadata: metadata || {},
            isRead: false
        }).returning();

        return notification;
    }

    async getNotifications(userId: string, limit: number = 50, unreadOnly: boolean = false) {
        let query = this.db.select()
            .from(notifications)
            .where(eq(notifications.userId, userId))
            .orderBy(desc(notifications.createdAt))
            .limit(limit);

        if (unreadOnly) {
            query = this.db.select()
                .from(notifications)
                .where(and(
                    eq(notifications.userId, userId),
                    eq(notifications.isRead, false)
                ))
                .orderBy(desc(notifications.createdAt))
                .limit(limit);
        }

        return await query;
    }

    async getUnreadCount(userId: string): Promise<number> {
        const unreadNotifications = await this.db.select()
            .from(notifications)
            .where(and(
                eq(notifications.userId, userId),
                eq(notifications.isRead, false)
            ));

        return unreadNotifications.length;
    }

    async markAsRead(notificationId: string, userId: string) {
        const [updated] = await this.db.update(notifications)
            .set({ isRead: true })
            .where(and(
                eq(notifications.id, notificationId),
                eq(notifications.userId, userId)
            ))
            .returning();

        return updated;
    }

    async markAllAsRead(userId: string) {
        await this.db.update(notifications)
            .set({ isRead: true })
            .where(and(
                eq(notifications.userId, userId),
                eq(notifications.isRead, false)
            ));

        return true;
    }

    async deleteNotification(notificationId: string, userId: string) {
        await this.db.delete(notifications)
            .where(and(
                eq(notifications.id, notificationId),
                eq(notifications.userId, userId)
            ));

        return true;
    }
}
