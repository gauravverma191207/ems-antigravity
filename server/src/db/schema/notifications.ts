import { pgTable, uuid, text, timestamp, boolean, pgEnum, jsonb, index } from 'drizzle-orm/pg-core';
import { users } from './users';

// Notification type enum
export const notificationTypeEnum = pgEnum('notification_type', [
    'meeting',
    'leave_status',
    'leave_approval',
    'birthday',
    'new_member',
    'task_update'
]);

// Notifications table
export const notifications = pgTable('notifications', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    type: notificationTypeEnum('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    metadata: jsonb('metadata').$type<{
        // Meeting
        meetingId?: string;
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
    }>(),
    isRead: boolean('is_read').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
    userIdx: index('notifications_user_idx').on(table.userId),
    readIdx: index('notifications_read_idx').on(table.isRead),
    createdAtIdx: index('notifications_created_at_idx').on(table.createdAt),
    userReadIdx: index('notifications_user_read_idx').on(table.userId, table.isRead),
}));
