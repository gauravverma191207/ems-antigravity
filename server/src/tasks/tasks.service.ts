import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { tasks, taskActivity, taskComments } from '../db/schema/tasks';
import { taskAssignees } from '../db/schema/task_assignees';
import { taskAttachments } from '../db/schema/task_attachments';
import { users } from '../db/schema/users';
import { eq, and, desc, inArray, sql, or, gt } from 'drizzle-orm';
import { CreateTaskDto, UpdateTaskDto, PinTaskDto, CreateCommentDto } from './dto/tasks.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class TasksService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
        private eventsGateway: EventsGateway,
    ) { }

    async findAll(filters: { status?: string; priority?: string; assignee?: string; project?: string }) {
        const { status, priority, assignee, project } = filters;

        let query = this.db
            .select({
                task: tasks,
                creator: users,
            })
            .from(tasks)
            .leftJoin(users, eq(tasks.createdBy, users.id));

        const conditions = [];
        if (status) conditions.push(eq(tasks.status, status as any));
        if (priority) conditions.push(eq(tasks.priority, priority as any));
        if (project) conditions.push(eq(tasks.project, project));

        if (assignee) {
            const assigneeTasks = await this.db
                .select({ taskId: taskAssignees.taskId })
                .from(taskAssignees)
                .where(eq(taskAssignees.userId, assignee));

            const taskIds = assigneeTasks.map(t => t.taskId);
            if (taskIds.length > 0) {
                conditions.push(inArray(tasks.id, taskIds));
            } else {
                return [];
            }
        }

        if (conditions.length > 0) {
            query.where(and(...conditions));
        }

        // Performance Optimization: 
        // If no specific status filter is active, exclude 'Done' tasks older than 7 days
        // This prevents loading thousands of old completed tasks
        if (!status) {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            query.where(
                and(
                    ...conditions,
                    or(
                        sql`${tasks.status} != 'Done'`,
                        and(
                            eq(tasks.status, 'Done'),
                            gt(tasks.updatedAt, sevenDaysAgo)
                        )
                    )
                )
            );
        } else {
            if (conditions.length > 0) {
                query.where(and(...conditions));
            }
        }

        const allTasks = await query;

        const taskIds = allTasks.map(t => t.task.id);
        let tasksAssigneesMap: Record<string, any[]> = {};

        if (taskIds.length > 0) {
            const assignees = await this.db
                .select({
                    taskId: taskAssignees.taskId,
                    user: users,
                })
                .from(taskAssignees)
                .leftJoin(users, eq(taskAssignees.userId, users.id))
                .where(inArray(taskAssignees.taskId, taskIds));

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

    async findOne(id: string) {
        const [task] = await this.db
            .select()
            .from(tasks)
            .where(eq(tasks.id, id))
            .limit(1);

        if (!task) {
            throw new NotFoundException('Task not found');
        }

        const assignees = await this.db
            .select({
                user: users,
            })
            .from(taskAssignees)
            .leftJoin(users, eq(taskAssignees.userId, users.id))
            .where(eq(taskAssignees.taskId, id));

        const activities = await this.db
            .select({
                activity: taskActivity,
                user: users,
            })
            .from(taskActivity)
            .leftJoin(users, eq(taskActivity.userId, users.id))
            .where(eq(taskActivity.taskId, id))
            .orderBy(desc(taskActivity.createdAt));

        const attachments = await this.db
            .select()
            .from(taskAttachments)
            .where(eq(taskAttachments.taskId, id));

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

    async create(createTaskDto: CreateTaskDto, user: any) {
        const assigneeIds = createTaskDto.assigneeIds || (createTaskDto.assigneeId ? [createTaskDto.assigneeId] : []);

        const [newTask] = await this.db
            .insert(tasks)
            .values({
                title: createTaskDto.title,
                description: createTaskDto.description || '',
                status: (createTaskDto.status || 'Todo') as any,
                priority: (createTaskDto.priority || 'Medium') as any,
                project: createTaskDto.project || null,
                projectId: createTaskDto.projectId || null,
                createdBy: user.userId,
                dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : null,
            })
            .returning();

        if (assigneeIds.length > 0) {
            await this.db.insert(taskAssignees).values(
                assigneeIds.map(userId => ({
                    taskId: newTask.id,
                    userId,
                }))
            );
        }

        if (createTaskDto.attachments && Array.isArray(createTaskDto.attachments) && createTaskDto.attachments.length > 0) {
            await this.db.insert(taskAttachments).values(
                createTaskDto.attachments.map((file: any) => ({
                    taskId: newTask.id,
                    userId: user.userId,
                    fileName: file.name,
                    fileUrl: file.url,
                    fileType: file.type,
                    fileSize: file.size,
                }))
            );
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

    async update(id: string, updateTaskDto: UpdateTaskDto, user: any) {
        const [currentTask] = await this.db
            .select()
            .from(tasks)
            .where(eq(tasks.id, id))
            .limit(1);

        if (!currentTask) {
            throw new NotFoundException('Task not found');
        }

        const changes: any = {};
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

            await this.db.delete(taskAssignees).where(eq(taskAssignees.taskId, id));

            if (newAssigneeIds.length > 0) {
                await this.db.insert(taskAssignees).values(
                    newAssigneeIds.map(userId => ({
                        taskId: id,
                        userId,
                    }))
                );
            }

            changes.assignees = { newCount: newAssigneeIds.length };
        }

        const updateData: any = {};
        if (updateTaskDto.title) updateData.title = updateTaskDto.title;
        if (updateTaskDto.description) updateData.description = updateTaskDto.description;
        if (updateTaskDto.status) updateData.status = updateTaskDto.status as any;
        if (updateTaskDto.priority) updateData.priority = updateTaskDto.priority as any;
        if (updateTaskDto.project !== undefined) updateData.project = updateTaskDto.project;
        if (updateTaskDto.projectId !== undefined) updateData.projectId = updateTaskDto.projectId;
        if (updateTaskDto.dueDate) updateData.dueDate = new Date(updateTaskDto.dueDate);

        let updatedTask = currentTask;
        if (Object.keys(updateData).length > 0) {
            updateData.updatedAt = new Date();
            [updatedTask] = await this.db
                .update(tasks)
                .set(updateData)
                .where(eq(tasks.id, id))
                .returning();
        }

        if (Object.keys(changes).length > 0) {
            let action = 'updated';
            if (changes.status) action = 'status_changed';
            else if (changes.priority) action = 'priority_changed';
            else if (changes.assignees) action = 'assigned';
            else if (changes.project) action = 'project_changed';
            else if (changes.description) action = 'description_updated';

            await this.logTaskActivity(id, user.userId, action, changes);
        }

        const [freshTask] = await this.db.select().from(tasks).where(eq(tasks.id, id));
        const freshAssignees = await this.db
            .select({ user: users })
            .from(taskAssignees)
            .leftJoin(users, eq(taskAssignees.userId, users.id))
            .where(eq(taskAssignees.taskId, id));

        this.eventsGateway.emit('task_updated', {
            ...freshTask,
            assignees: freshAssignees.map(a => a.user).filter(Boolean)
        });

        return updatedTask;
    }

    async pin(id: string, pinTaskDto: PinTaskDto, user: any) {
        const [updatedTask] = await this.db
            .update(tasks)
            .set({
                isPinned: pinTaskDto.pinned,
                pinnedBy: pinTaskDto.pinned ? user.userId : null,
                updatedAt: new Date(),
            })
            .where(eq(tasks.id, id))
            .returning();

        await this.logTaskActivity(
            id,
            user.userId,
            pinTaskDto.pinned ? 'pinned' : 'unpinned'
        );

        return updatedTask;
    }

    async remove(id: string, user: any) {
        await this.logTaskActivity(id, user.userId, 'deleted');
        await this.db.delete(tasks).where(eq(tasks.id, id));
        this.eventsGateway.emit('task_deleted', id);
        return { message: 'Task deleted successfully' };
    }

    async getActivity(id: string) {
        const activities = await this.db
            .select({
                activity: taskActivity,
                user: users,
            })
            .from(taskActivity)
            .leftJoin(users, eq(taskActivity.userId, users.id))
            .where(eq(taskActivity.taskId, id))
            .orderBy(desc(taskActivity.createdAt));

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

    async addComment(id: string, createCommentDto: CreateCommentDto, user: any) {
        const [newComment] = await this.db
            .insert(taskComments)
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

    private async logTaskActivity(taskId: string, userId: string, action: string, changes?: any) {
        await this.db.insert(taskActivity).values({
            taskId,
            userId,
            action: action as any,
            changes: changes || null,
        });
    }
}
