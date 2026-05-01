"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const tasks_1 = require("../db/schema/tasks");
const task_assignees_1 = require("../db/schema/task_assignees");
const task_attachments_1 = require("../db/schema/task_attachments");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
const events_gateway_1 = require("../events/events.gateway");
let TasksService = class TasksService {
    constructor(db, eventsGateway) {
        this.db = db;
        this.eventsGateway = eventsGateway;
    }
    async findAll(filters) {
        const { status, priority, assignee, project } = filters;
        let query = this.db
            .select({
            task: tasks_1.tasks,
            creator: users_1.users,
        })
            .from(tasks_1.tasks)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(tasks_1.tasks.createdBy, users_1.users.id));
        const conditions = [];
        if (status)
            conditions.push((0, drizzle_orm_1.eq)(tasks_1.tasks.status, status));
        if (priority)
            conditions.push((0, drizzle_orm_1.eq)(tasks_1.tasks.priority, priority));
        if (project)
            conditions.push((0, drizzle_orm_1.eq)(tasks_1.tasks.project, project));
        if (assignee) {
            const assigneeTasks = await this.db
                .select({ taskId: task_assignees_1.taskAssignees.taskId })
                .from(task_assignees_1.taskAssignees)
                .where((0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.userId, assignee));
            const taskIds = assigneeTasks.map(t => t.taskId);
            if (taskIds.length > 0) {
                conditions.push((0, drizzle_orm_1.inArray)(tasks_1.tasks.id, taskIds));
            }
            else {
                return [];
            }
        }
        if (conditions.length > 0) {
            query.where((0, drizzle_orm_1.and)(...conditions));
        }
        // Performance Optimization: 
        // If no specific status filter is active, exclude 'Done' tasks older than 7 days
        // This prevents loading thousands of old completed tasks
        if (!status) {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            query.where((0, drizzle_orm_1.and)(...conditions, (0, drizzle_orm_1.or)((0, drizzle_orm_1.sql) `${tasks_1.tasks.status} != 'Done'`, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(tasks_1.tasks.status, 'Done'), (0, drizzle_orm_1.gt)(tasks_1.tasks.updatedAt, sevenDaysAgo)))));
        }
        else {
            if (conditions.length > 0) {
                query.where((0, drizzle_orm_1.and)(...conditions));
            }
        }
        const allTasks = await query;
        const taskIds = allTasks.map(t => t.task.id);
        let tasksAssigneesMap = {};
        if (taskIds.length > 0) {
            const assignees = await this.db
                .select({
                taskId: task_assignees_1.taskAssignees.taskId,
                user: users_1.users,
            })
                .from(task_assignees_1.taskAssignees)
                .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.userId, users_1.users.id))
                .where((0, drizzle_orm_1.inArray)(task_assignees_1.taskAssignees.taskId, taskIds));
            assignees.forEach(a => {
                if (!tasksAssigneesMap[a.taskId]) {
                    tasksAssigneesMap[a.taskId] = [];
                }
                if (a.user) {
                    tasksAssigneesMap[a.taskId].push(a.user);
                }
            });
        }
        return allTasks.map((t) => ({
            ...t.task,
            assignees: tasksAssigneesMap[t.task.id] || [],
            creator: t.creator,
        }));
    }
    async findOne(id) {
        const [task] = await this.db
            .select()
            .from(tasks_1.tasks)
            .where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id))
            .limit(1);
        if (!task) {
            throw new common_1.NotFoundException('Task not found');
        }
        const assignees = await this.db
            .select({
            user: users_1.users,
        })
            .from(task_assignees_1.taskAssignees)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.taskId, id));
        const activities = await this.db
            .select({
            activity: tasks_1.taskActivity,
            user: users_1.users,
        })
            .from(tasks_1.taskActivity)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(tasks_1.taskActivity.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(tasks_1.taskActivity.taskId, id))
            .orderBy((0, drizzle_orm_1.desc)(tasks_1.taskActivity.createdAt));
        const attachments = await this.db
            .select()
            .from(task_attachments_1.taskAttachments)
            .where((0, drizzle_orm_1.eq)(task_attachments_1.taskAttachments.taskId, id));
        return {
            ...task,
            assignees: assignees.map(a => a.user).filter(Boolean),
            activities: activities.map((a) => ({
                ...a.activity,
                user: a.user,
            })),
            attachments,
        };
    }
    async create(createTaskDto, user) {
        const assigneeIds = createTaskDto.assigneeIds || (createTaskDto.assigneeId ? [createTaskDto.assigneeId] : []);
        const [newTask] = await this.db
            .insert(tasks_1.tasks)
            .values({
            title: createTaskDto.title,
            description: createTaskDto.description || '',
            status: (createTaskDto.status || 'Todo'),
            priority: (createTaskDto.priority || 'Medium'),
            project: createTaskDto.project || null,
            projectId: createTaskDto.projectId || null,
            createdBy: user.userId,
            dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : null,
        })
            .returning();
        if (assigneeIds.length > 0) {
            await this.db.insert(task_assignees_1.taskAssignees).values(assigneeIds.map(userId => ({
                taskId: newTask.id,
                userId,
            })));
        }
        if (createTaskDto.attachments && Array.isArray(createTaskDto.attachments) && createTaskDto.attachments.length > 0) {
            await this.db.insert(task_attachments_1.taskAttachments).values(createTaskDto.attachments.map((file) => ({
                taskId: newTask.id,
                userId: user.userId,
                fileName: file.name,
                fileUrl: file.url,
                fileType: file.type,
                fileSize: file.size,
            })));
        }
        await this.logTaskActivity(newTask.id, user.userId, 'created', {
            title: newTask.title,
            status: newTask.status,
            priority: newTask.priority,
        });
        if (assigneeIds.length > 0) {
            await this.logTaskActivity(newTask.id, user.userId, 'assigned', {
                count: assigneeIds.length
            });
        }
        this.eventsGateway.emit('task_created', {
            ...newTask,
            assignees: assigneeIds.map(id => ({ id })),
            creator: { id: user.userId, firstName: user.firstName, lastName: user.lastName }
        });
        return newTask;
    }
    async update(id, updateTaskDto, user) {
        const [currentTask] = await this.db
            .select()
            .from(tasks_1.tasks)
            .where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id))
            .limit(1);
        if (!currentTask) {
            throw new common_1.NotFoundException('Task not found');
        }
        const changes = {};
        if (updateTaskDto.status && updateTaskDto.status !== currentTask.status) {
            changes.status = { old: currentTask.status, new: updateTaskDto.status };
        }
        if (updateTaskDto.priority && updateTaskDto.priority !== currentTask.priority) {
            changes.priority = { old: currentTask.priority, new: updateTaskDto.priority };
        }
        if (updateTaskDto.project && updateTaskDto.project !== currentTask.project) {
            changes.project = { old: currentTask.project, new: updateTaskDto.project };
        }
        if (updateTaskDto.description && updateTaskDto.description !== currentTask.description) {
            changes.description = { old: 'updated', new: 'updated' };
        }
        if (updateTaskDto.assigneeIds || updateTaskDto.assigneeId) {
            const newAssigneeIds = updateTaskDto.assigneeIds || (updateTaskDto.assigneeId ? [updateTaskDto.assigneeId] : []);
            await this.db.delete(task_assignees_1.taskAssignees).where((0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.taskId, id));
            if (newAssigneeIds.length > 0) {
                await this.db.insert(task_assignees_1.taskAssignees).values(newAssigneeIds.map(userId => ({
                    taskId: id,
                    userId,
                })));
            }
            changes.assignees = { newCount: newAssigneeIds.length };
        }
        const updateData = {};
        if (updateTaskDto.title)
            updateData.title = updateTaskDto.title;
        if (updateTaskDto.description)
            updateData.description = updateTaskDto.description;
        if (updateTaskDto.status)
            updateData.status = updateTaskDto.status;
        if (updateTaskDto.priority)
            updateData.priority = updateTaskDto.priority;
        if (updateTaskDto.project !== undefined)
            updateData.project = updateTaskDto.project;
        if (updateTaskDto.projectId !== undefined)
            updateData.projectId = updateTaskDto.projectId;
        if (updateTaskDto.dueDate)
            updateData.dueDate = new Date(updateTaskDto.dueDate);
        let updatedTask = currentTask;
        if (Object.keys(updateData).length > 0) {
            updateData.updatedAt = new Date();
            [updatedTask] = await this.db
                .update(tasks_1.tasks)
                .set(updateData)
                .where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id))
                .returning();
        }
        if (Object.keys(changes).length > 0) {
            let action = 'updated';
            if (changes.status)
                action = 'status_changed';
            else if (changes.priority)
                action = 'priority_changed';
            else if (changes.assignees)
                action = 'assigned';
            else if (changes.project)
                action = 'project_changed';
            else if (changes.description)
                action = 'description_updated';
            await this.logTaskActivity(id, user.userId, action, changes);
        }
        const [freshTask] = await this.db.select().from(tasks_1.tasks).where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id));
        const freshAssignees = await this.db
            .select({ user: users_1.users })
            .from(task_assignees_1.taskAssignees)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(task_assignees_1.taskAssignees.taskId, id));
        this.eventsGateway.emit('task_updated', {
            ...freshTask,
            assignees: freshAssignees.map(a => a.user).filter(Boolean)
        });
        return updatedTask;
    }
    async pin(id, pinTaskDto, user) {
        const [updatedTask] = await this.db
            .update(tasks_1.tasks)
            .set({
            isPinned: pinTaskDto.pinned,
            pinnedBy: pinTaskDto.pinned ? user.userId : null,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id))
            .returning();
        await this.logTaskActivity(id, user.userId, pinTaskDto.pinned ? 'pinned' : 'unpinned');
        return updatedTask;
    }
    async remove(id, user) {
        await this.logTaskActivity(id, user.userId, 'deleted');
        await this.db.delete(tasks_1.tasks).where((0, drizzle_orm_1.eq)(tasks_1.tasks.id, id));
        this.eventsGateway.emit('task_deleted', id);
        return { message: 'Task deleted successfully' };
    }
    async getActivity(id) {
        const activities = await this.db
            .select({
            activity: tasks_1.taskActivity,
            user: users_1.users,
        })
            .from(tasks_1.taskActivity)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(tasks_1.taskActivity.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(tasks_1.taskActivity.taskId, id))
            .orderBy((0, drizzle_orm_1.desc)(tasks_1.taskActivity.createdAt));
        return activities.map((a) => ({
            ...a.activity,
            user: a.user
                ? {
                    id: a.user.id,
                    firstName: a.user.firstName,
                    lastName: a.user.lastName,
                    avatar: a.user.avatar,
                }
                : null,
        }));
    }
    async addComment(id, createCommentDto, user) {
        const [newComment] = await this.db
            .insert(tasks_1.taskComments)
            .values({
            taskId: id,
            userId: user.userId,
            content: createCommentDto.content.trim(),
        })
            .returning();
        await this.logTaskActivity(id, user.userId, 'updated', {
            comment: 'added',
            content: createCommentDto.content.trim(),
        });
        return newComment;
    }
    async logTaskActivity(taskId, userId, action, changes) {
        await this.db.insert(tasks_1.taskActivity).values({
            taskId,
            userId,
            action: action,
            changes: changes || null,
        });
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase,
        events_gateway_1.EventsGateway])
], TasksService);
