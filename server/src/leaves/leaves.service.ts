import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { leaveRequests } from '../db/schema/hrms';
import { users } from '../db/schema/users';
import { eq, and, desc } from 'drizzle-orm';
import { CreateLeaveDto, ApproveRejectLeaveDto } from './dto/leaves.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class LeavesService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
        private notificationsService: NotificationsService,
    ) { }

    async findAll(status?: string, userId?: string) {
        const allLeaves = await this.db
            .select({
                leave: leaveRequests,
                user: users,
                approver: users,
            })
            .from(leaveRequests)
            .leftJoin(users, eq(leaveRequests.userId, users.id))
            .leftJoin(users, eq(leaveRequests.approvedBy, users.id))
            .orderBy(desc(leaveRequests.createdAt));

        return allLeaves.map((l) => ({
            ...l.leave,
            user: l.user,
            approver: l.approver,
        }));
    }

    async findMyLeaves(userId: string) {
        return await this.db
            .select()
            .from(leaveRequests)
            .where(eq(leaveRequests.userId, userId))
            .orderBy(desc(leaveRequests.createdAt));
    }

    async findPendingApprovals(user: any) {
        const [currentUser] = await this.db.select().from(users).where(eq(users.id, user.userId));

        if (!currentUser) {
            throw new NotFoundException('User not found');
        }

        let query = this.db
            .select({
                leave: leaveRequests,
                user: users,
            })
            .from(leaveRequests)
            .leftJoin(users, eq(leaveRequests.userId, users.id))
            .where(eq(leaveRequests.status, 'Pending'))
            .orderBy(desc(leaveRequests.createdAt)).$dynamic();

        // If not HR/Admin, only show requests from reportees
        if (!['HR', 'Lead HR', 'Admin'].includes(currentUser.role)) {
            query = query.where(
                and(
                    eq(leaveRequests.status, 'Pending'),
                    eq(users.reportingTo, user.userId)
                )
            );
        }

        const pendingLeaves = await query;

        return pendingLeaves.map((l) => ({
            ...l.leave,
            user: l.user,
        }));
    }

    async create(createLeaveDto: CreateLeaveDto, user: any) {
        const [newLeave] = await this.db
            .insert(leaveRequests)
            .values({
                userId: user.userId,
                type: createLeaveDto.type,
                startDate: createLeaveDto.startDate,
                endDate: createLeaveDto.endDate,
                reason: createLeaveDto.reason || null,
                status: 'Pending',
            } as any)
            .returning();

        // Get user details for notification
        const [currentUser] = await this.db.select().from(users).where(eq(users.id, user.userId));

        // Send notification to manager if user has a reporting manager
        if (currentUser?.reportingTo) {
            await this.notificationsService.createNotification(
                currentUser.reportingTo,
                'leave_approval',
                'Leave Approval Pending ⏳',
                `${currentUser.firstName} ${currentUser.lastName} has requested ${createLeaveDto.type} leave from ${createLeaveDto.startDate} to ${createLeaveDto.endDate}`,
                {
                    leaveId: newLeave.id,
                    leaveType: createLeaveDto.type,
                    startDate: createLeaveDto.startDate,
                    endDate: createLeaveDto.endDate,
                    employeeId: user.userId,
                    employeeName: `${currentUser.firstName} ${currentUser.lastName}`
                }
            );
        }

        return newLeave;
    }

    async approve(id: string, approveRejectLeaveDto: ApproveRejectLeaveDto, user: any) {
        const [currentUser] = await this.db.select().from(users).where(eq(users.id, user.userId));
        const [leaveRequest] = await this.db
            .select({
                leave: leaveRequests,
                requester: users
            })
            .from(leaveRequests)
            .leftJoin(users, eq(leaveRequests.userId, users.id))
            .where(eq(leaveRequests.id, id));

        if (!leaveRequest) {
            throw new NotFoundException('Leave request not found');
        }

        // Authorization check: Must be HR/Admin OR the requester's manager
        const isHR = ['HR', 'Lead HR', 'Admin'].includes(currentUser.role);
        const isManager = leaveRequest.requester?.reportingTo === user.userId;

        if (!isHR && !isManager) {
            throw new ForbiddenException('Unauthorized to approve this request');
        }

        const [approvedLeave] = await this.db
            .update(leaveRequests)
            .set({
                status: 'Approved',
                approvedBy: user.userId,
                approvedAt: new Date(),
                managerNotes: approveRejectLeaveDto.notes || null,
                updatedAt: new Date(),
            } as any)
            .where(eq(leaveRequests.id, id))
            .returning();

        // Send notification to employee
        if (leaveRequest.requester) {
            await this.notificationsService.createNotification(
                leaveRequest.requester.id,
                'leave_status',
                'Leave Request Approved ✅',
                `Your ${leaveRequest.leave.type} leave from ${leaveRequest.leave.startDate} to ${leaveRequest.leave.endDate} has been approved`,
                {
                    leaveId: approvedLeave.id,
                    leaveType: approvedLeave.type,
                    startDate: approvedLeave.startDate,
                    endDate: approvedLeave.endDate,
                    status: 'Approved',
                    managerNotes: approveRejectLeaveDto.notes
                }
            );
        }

        return approvedLeave;
    }

    async reject(id: string, approveRejectLeaveDto: ApproveRejectLeaveDto, user: any) {
        const [currentUser] = await this.db.select().from(users).where(eq(users.id, user.userId));
        const [leaveRequest] = await this.db
            .select({
                leave: leaveRequests,
                requester: users
            })
            .from(leaveRequests)
            .leftJoin(users, eq(leaveRequests.userId, users.id))
            .where(eq(leaveRequests.id, id));

        if (!leaveRequest) {
            throw new NotFoundException('Leave request not found');
        }

        // Authorization check: Must be HR/Admin OR the requester's manager
        const isHR = ['HR', 'Lead HR', 'Admin'].includes(currentUser.role);
        const isManager = leaveRequest.requester?.reportingTo === user.userId;

        if (!isHR && !isManager) {
            throw new ForbiddenException('Unauthorized to reject this request');
        }

        const [rejectedLeave] = await this.db
            .update(leaveRequests)
            .set({
                status: 'Rejected',
                rejectedBy: user.userId,
                rejectedAt: new Date(),
                managerNotes: approveRejectLeaveDto.notes || null,
                updatedAt: new Date(),
            } as any)
            .where(eq(leaveRequests.id, id))
            .returning();

        // Send notification to employee
        if (leaveRequest.requester) {
            await this.notificationsService.createNotification(
                leaveRequest.requester.id,
                'leave_status',
                'Leave Request Rejected ❌',
                `Your ${leaveRequest.leave.type} leave from ${leaveRequest.leave.startDate} to ${leaveRequest.leave.endDate} has been rejected`,
                {
                    leaveId: rejectedLeave.id,
                    leaveType: rejectedLeave.type,
                    startDate: rejectedLeave.startDate,
                    endDate: rejectedLeave.endDate,
                    status: 'Rejected',
                    managerNotes: approveRejectLeaveDto.notes
                }
            );
        }

        return rejectedLeave;
    }
}
