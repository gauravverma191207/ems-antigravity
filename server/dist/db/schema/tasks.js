"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.taskComments = exports.taskActivity = exports.tasks = exports.projects = exports.taskActivityActionEnum = exports.projectStatusEnum = exports.taskPriorityEnum = exports.taskStatusEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
exports.taskStatusEnum = (0, pg_core_1.pgEnum)('task_status', ['Todo', 'In Progress', 'Review', 'Done']);
exports.taskPriorityEnum = (0, pg_core_1.pgEnum)('task_priority', ['Low', 'Medium', 'High']);
exports.projectStatusEnum = (0, pg_core_1.pgEnum)('project_status', ['active', 'on_hold', 'completed']);
exports.taskActivityActionEnum = (0, pg_core_1.pgEnum)('task_activity_action', [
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
exports.projects = (0, pg_core_1.pgTable)('projects', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.varchar)('name', { length: 255 }).notNull(),
    description: (0, pg_core_1.text)('description'),
    status: (0, exports.projectStatusEnum)('status').default('active').notNull(),
    createdBy: (0, pg_core_1.uuid)('created_by').references(() => users_1.users.id, { onDelete: 'set null' }),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    statusIdx: (0, pg_core_1.index)('projects_status_idx').on(table.status),
}));
// Enhanced Tasks Table
exports.tasks = (0, pg_core_1.pgTable)('tasks', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    title: (0, pg_core_1.varchar)('title', { length: 255 }).notNull(),
    description: (0, pg_core_1.text)('description'), // Will store rich HTML content
    status: (0, exports.taskStatusEnum)('status').default('Todo').notNull(),
    priority: (0, exports.taskPriorityEnum)('priority').default('Medium').notNull(),
    project: (0, pg_core_1.varchar)('project', { length: 255 }), // Simple project name
    projectId: (0, pg_core_1.uuid)('project_id').references(() => exports.projects.id, { onDelete: 'set null' }), // Optional link to projects table
    createdBy: (0, pg_core_1.uuid)('created_by').references(() => users_1.users.id, { onDelete: 'set null' }),
    dueDate: (0, pg_core_1.timestamp)('due_date'),
    isPinned: (0, pg_core_1.boolean)('is_pinned').default(false).notNull(), // User-specific pinning (will need separate table for multi-user)
    pinnedBy: (0, pg_core_1.uuid)('pinned_by').references(() => users_1.users.id, { onDelete: 'set null' }), // Who pinned it
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    statusIdx: (0, pg_core_1.index)('tasks_status_idx').on(table.status),
    dueDateIdx: (0, pg_core_1.index)('tasks_due_date_idx').on(table.dueDate),
    projectIdx: (0, pg_core_1.index)('tasks_project_idx').on(table.projectId),
    priorityIdx: (0, pg_core_1.index)('tasks_priority_idx').on(table.priority),
}));
// Task Activity Log Table
exports.taskActivity = (0, pg_core_1.pgTable)('task_activity', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    taskId: (0, pg_core_1.uuid)('task_id').references(() => exports.tasks.id, { onDelete: 'cascade' }).notNull(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'set null' }),
    action: (0, exports.taskActivityActionEnum)('action').notNull(),
    changes: (0, pg_core_1.jsonb)('changes'), // { field: { old: value, new: value } }
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
}, (table) => ({
    taskIdx: (0, pg_core_1.index)('task_activity_task_idx').on(table.taskId),
    userIdx: (0, pg_core_1.index)('task_activity_user_idx').on(table.userId),
    taskUserIdx: (0, pg_core_1.index)('task_activity_task_user_idx').on(table.taskId, table.userId),
}));
// Task Comments Table
exports.taskComments = (0, pg_core_1.pgTable)('task_comments', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    taskId: (0, pg_core_1.uuid)('task_id').references(() => exports.tasks.id, { onDelete: 'cascade' }).notNull(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'set null' }),
    content: (0, pg_core_1.text)('content').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    taskIdx: (0, pg_core_1.index)('task_comments_task_idx').on(table.taskId),
    userIdx: (0, pg_core_1.index)('task_comments_user_idx').on(table.userId),
}));
