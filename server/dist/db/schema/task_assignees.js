"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskAssigneesRelations = exports.taskAssignees = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
const tasks_1 = require("./tasks");
const drizzle_orm_1 = require("drizzle-orm");
exports.taskAssignees = (0, pg_core_1.pgTable)('task_assignees', {
    taskId: (0, pg_core_1.uuid)('task_id').notNull().references(() => tasks_1.tasks.id, { onDelete: 'cascade' }),
    userId: (0, pg_core_1.uuid)('user_id').notNull().references(() => users_1.users.id, { onDelete: 'cascade' }),
    assignedAt: (0, pg_core_1.timestamp)('assigned_at').defaultNow().notNull(),
}, (t) => ({
    pk: (0, pg_core_1.primaryKey)(t.taskId, t.userId),
}));
exports.taskAssigneesRelations = (0, drizzle_orm_1.relations)(exports.taskAssignees, ({ one }) => ({
    task: one(tasks_1.tasks, {
        fields: [exports.taskAssignees.taskId],
        references: [tasks_1.tasks.id],
    }),
    user: one(users_1.users, {
        fields: [exports.taskAssignees.userId],
        references: [users_1.users.id],
    }),
}));
