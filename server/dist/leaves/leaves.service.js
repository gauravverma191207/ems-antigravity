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
exports.LeavesService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const hrms_1 = require("../db/schema/hrms");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
const notifications_service_1 = require("../notifications/notifications.service");
let LeavesService = class LeavesService {
    constructor(db, notificationsService) {
        this.db = db;
        this.notificationsService = notificationsService;
    }
    async findAll(status, userId) {
        const allLeaves = await this.db
            .select({
            leave: hrms_1.leaveRequests,
            user: users_1.users,
            approver: users_1.users,
        })
            .from(hrms_1.leaveRequests)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(hrms_1.leaveRequests.userId, users_1.users.id))
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(hrms_1.leaveRequests.approvedBy, users_1.users.id))
            .orderBy((0, drizzle_orm_1.desc)(hrms_1.leaveRequests.createdAt));
        return allLeaves.map((l) => ({
            ...l.leave,
            user: l.user,
            approver: l.approver,
        }));
    }
    async findMyLeaves(userId) {
        return await this.db
            .select()
            .from(hrms_1.leaveRequests)
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.userId, userId))
            .orderBy((0, drizzle_orm_1.desc)(hrms_1.leaveRequests.createdAt));
    }
    async findPendingApprovals(user) {
        const [currentUser] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        if (!currentUser) {
            throw new common_1.NotFoundException('User not found');
        }
        let query = this.db
            .select({
            leave: hrms_1.leaveRequests,
            user: users_1.users,
        })
            .from(hrms_1.leaveRequests)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(hrms_1.leaveRequests.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.status, 'Pending'))
            .orderBy((0, drizzle_orm_1.desc)(hrms_1.leaveRequests.createdAt)).$dynamic();
        // If not HR/Admin, only show requests from reportees
        if (!['HR', 'Lead HR', 'Admin'].includes(currentUser.role)) {
            query = query.where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.status, 'Pending'), (0, drizzle_orm_1.eq)(users_1.users.reportingTo, user.userId)));
        }
        const pendingLeaves = await query;
        return pendingLeaves.map((l) => ({
            ...l.leave,
            user: l.user,
        }));
    }
    async create(createLeaveDto, user) {
        const [newLeave] = await this.db
            .insert(hrms_1.leaveRequests)
            .values({
            userId: user.userId,
            type: createLeaveDto.type,
            startDate: createLeaveDto.startDate,
            endDate: createLeaveDto.endDate,
            reason: createLeaveDto.reason || null,
            status: 'Pending',
        })
            .returning();
        // Get user details for notification
        const [currentUser] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        // Send notification to manager if user has a reporting manager
        if (currentUser?.reportingTo) {
            await this.notificationsService.createNotification(currentUser.reportingTo, 'leave_approval', 'Leave Approval Pending ⏳', `${currentUser.firstName} ${currentUser.lastName} has requested ${createLeaveDto.type} leave from ${createLeaveDto.startDate} to ${createLeaveDto.endDate}`, {
                leaveId: newLeave.id,
                leaveType: createLeaveDto.type,
                startDate: createLeaveDto.startDate,
                endDate: createLeaveDto.endDate,
                employeeId: user.userId,
                employeeName: `${currentUser.firstName} ${currentUser.lastName}`
            });
        }
        return newLeave;
    }
    async approve(id, approveRejectLeaveDto, user) {
        const [currentUser] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        const [leaveRequest] = await this.db
            .select({
            leave: hrms_1.leaveRequests,
            requester: users_1.users
        })
            .from(hrms_1.leaveRequests)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(hrms_1.leaveRequests.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.id, id));
        if (!leaveRequest) {
            throw new common_1.NotFoundException('Leave request not found');
        }
        // Authorization check: Must be HR/Admin OR the requester's manager
        const isHR = ['HR', 'Lead HR', 'Admin'].includes(currentUser.role);
        const isManager = leaveRequest.requester?.reportingTo === user.userId;
        if (!isHR && !isManager) {
            throw new common_1.ForbiddenException('Unauthorized to approve this request');
        }
        const [approvedLeave] = await this.db
            .update(hrms_1.leaveRequests)
            .set({
            status: 'Approved',
            approvedBy: user.userId,
            approvedAt: new Date(),
            managerNotes: approveRejectLeaveDto.notes || null,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.id, id))
            .returning();
        // Send notification to employee
        if (leaveRequest.requester) {
            await this.notificationsService.createNotification(leaveRequest.requester.id, 'leave_status', 'Leave Request Approved ✅', `Your ${leaveRequest.leave.type} leave from ${leaveRequest.leave.startDate} to ${leaveRequest.leave.endDate} has been approved`, {
                leaveId: approvedLeave.id,
                leaveType: approvedLeave.type,
                startDate: approvedLeave.startDate,
                endDate: approvedLeave.endDate,
                status: 'Approved',
                managerNotes: approveRejectLeaveDto.notes
            });
        }
        return approvedLeave;
    }
    async reject(id, approveRejectLeaveDto, user) {
        const [currentUser] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        const [leaveRequest] = await this.db
            .select({
            leave: hrms_1.leaveRequests,
            requester: users_1.users
        })
            .from(hrms_1.leaveRequests)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(hrms_1.leaveRequests.userId, users_1.users.id))
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.id, id));
        if (!leaveRequest) {
            throw new common_1.NotFoundException('Leave request not found');
        }
        // Authorization check: Must be HR/Admin OR the requester's manager
        const isHR = ['HR', 'Lead HR', 'Admin'].includes(currentUser.role);
        const isManager = leaveRequest.requester?.reportingTo === user.userId;
        if (!isHR && !isManager) {
            throw new common_1.ForbiddenException('Unauthorized to reject this request');
        }
        const [rejectedLeave] = await this.db
            .update(hrms_1.leaveRequests)
            .set({
            status: 'Rejected',
            rejectedBy: user.userId,
            rejectedAt: new Date(),
            managerNotes: approveRejectLeaveDto.notes || null,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(hrms_1.leaveRequests.id, id))
            .returning();
        // Send notification to employee
        if (leaveRequest.requester) {
            await this.notificationsService.createNotification(leaveRequest.requester.id, 'leave_status', 'Leave Request Rejected ❌', `Your ${leaveRequest.leave.type} leave from ${leaveRequest.leave.startDate} to ${leaveRequest.leave.endDate} has been rejected`, {
                leaveId: rejectedLeave.id,
                leaveType: rejectedLeave.type,
                startDate: rejectedLeave.startDate,
                endDate: rejectedLeave.endDate,
                status: 'Rejected',
                managerNotes: approveRejectLeaveDto.notes
            });
        }
        return rejectedLeave;
    }
};
exports.LeavesService = LeavesService;
exports.LeavesService = LeavesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase,
        notifications_service_1.NotificationsService])
], LeavesService);
