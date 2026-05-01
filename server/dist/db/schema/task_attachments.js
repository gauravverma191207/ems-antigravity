"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskAttachments = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const tasks_1 = require("./tasks");
const users_1 = require("./users");
exports.taskAttachments = (0, pg_core_1.pgTable)('task_attachments', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    taskId: (0, pg_core_1.uuid)('task_id').references(() => tasks_1.tasks.id, { onDelete: 'cascade' }).notNull(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'set null' }),
    fileName: (0, pg_core_1.varchar)('file_name', { length: 255 }).notNull(),
    fileUrl: (0, pg_core_1.varchar)('file_url', { length: 512 }).notNull(),
    fileType: (0, pg_core_1.varchar)('file_type', { length: 100 }),
    fileSize: (0, pg_core_1.integer)('file_size'),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
}, (table) => ({
    taskIdx: (0, pg_core_1.index)('task_attachments_task_idx').on(table.taskId),
}));
