import { pgTable, uuid, varchar, text, timestamp, index, pgEnum, jsonb, boolean } from 'drizzle-orm/pg-core';
import { users } from './users';

export const taskStatusEnum = pgEnum('task_status', ['Todo', 'In Progress', 'Review', 'Done']);
export const taskPriorityEnum = pgEnum('task_priority', ['Low', 'Medium', 'High']);
export const projectStatusEnum = pgEnum('project_status', ['active', 'on_hold', 'completed']);
export const taskActivityActionEnum = pgEnum('task_activity_action', [
    'created',
    'updated',
    'assigned',
    'status_changed',
    'priority_changed',
    'project_changed',
    'description_updated',
    'due_date_changed',
    'pinned',
    'unpinned',
    'deleted'
]);

// Projects Table
export const projects = pgTable('projects', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    status: projectStatusEnum('status').default('active').notNull(),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    statusIdx: index('projects_status_idx').on(table.status),
}));

// Enhanced Tasks Table
export const tasks = pgTable('tasks', {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'), // Will store rich HTML content
    status: taskStatusEnum('status').default('Todo').notNull(),
    priority: taskPriorityEnum('priority').default('Medium').notNull(),
    project: varchar('project', { length: 255 }), // Simple project name
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'set null' }), // Optional link to projects table
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    dueDate: timestamp('due_date'),
    isPinned: boolean('is_pinned').default(false).notNull(), // User-specific pinning (will need separate table for multi-user)
    pinnedBy: uuid('pinned_by').references(() => users.id, { onDelete: 'set null' }), // Who pinned it
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    statusIdx: index('tasks_status_idx').on(table.status),
    dueDateIdx: index('tasks_due_date_idx').on(table.dueDate),
    projectIdx: index('tasks_project_idx').on(table.projectId),
    priorityIdx: index('tasks_priority_idx').on(table.priority),
}));

// Task Activity Log Table
export const taskActivity = pgTable('task_activity', {
    id: uuid('id').defaultRandom().primaryKey(),
    taskId: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    action: taskActivityActionEnum('action').notNull(),
    changes: jsonb('changes'), // { field: { old: value, new: value } }
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
    taskIdx: index('task_activity_task_idx').on(table.taskId),
    userIdx: index('task_activity_user_idx').on(table.userId),
    taskUserIdx: index('task_activity_task_user_idx').on(table.taskId, table.userId),
}));

// Task Comments Table
export const taskComments = pgTable('task_comments', {
    id: uuid('id').defaultRandom().primaryKey(),
    taskId: uuid('task_id').references(() => tasks.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    taskIdx: index('task_comments_task_idx').on(table.taskId),
    userIdx: index('task_comments_user_idx').on(table.userId),
}));

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskActivity = typeof taskActivity.$inferSelect;
export type NewTaskActivity = typeof taskActivity.$inferInsert;
export type TaskComment = typeof taskComments.$inferSelect;
export type NewTaskComment = typeof taskComments.$inferInsert;
