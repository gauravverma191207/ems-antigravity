import { pgTable, uuid, timestamp, primaryKey } from 'drizzle-orm/pg-core';
import { users } from './users';
import { tasks } from './tasks';
import { relations } from 'drizzle-orm';

export const taskAssignees = pgTable('task_assignees', {
    taskId: uuid('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
}, (t) => ({
    pk: primaryKey(t.taskId, t.userId),
}));

export const taskAssigneesRelations = relations(taskAssignees, ({ one }) => ({
    task: one(tasks, {
        fields: [taskAssignees.taskId],
        references: [tasks.id],
    }),
    user: one(users, {
        fields: [taskAssignees.userId],
        references: [users.id],
    }),
}));
