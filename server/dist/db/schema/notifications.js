"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifications = exports.notificationTypeEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
// Notification type enum
exports.notificationTypeEnum = (0, pg_core_1.pgEnum)('notification_type', [
    'meeting',
    'leave_status',
    'leave_approval',
    'birthday',
    'new_member',
    'task_update'
]);
// Notifications table
exports.notifications = (0, pg_core_1.pgTable)('notifications', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    type: (0, exports.notificationTypeEnum)('type').notNull(),
    title: (0, pg_core_1.text)('title').notNull(),
    message: (0, pg_core_1.text)('message').notNull(),
    metadata: (0, pg_core_1.jsonb)('metadata').$type(),
    isRead: (0, pg_core_1.boolean)('is_read').default(false).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
}, (table) => ({
    userIdx: (0, pg_core_1.index)('notifications_user_idx').on(table.userId),
    readIdx: (0, pg_core_1.index)('notifications_read_idx').on(table.isRead),
    createdAtIdx: (0, pg_core_1.index)('notifications_created_at_idx').on(table.createdAt),
    userReadIdx: (0, pg_core_1.index)('notifications_user_read_idx').on(table.userId, table.isRead),
}));
