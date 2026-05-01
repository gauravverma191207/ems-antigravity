"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.holidays = exports.leaveRequests = exports.attendance = exports.leaveTypeEnum = exports.leaveStatusEnum = exports.attendanceStatusEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
exports.attendanceStatusEnum = (0, pg_core_1.pgEnum)('attendance_status', ['Present', 'Late', 'Absent']);
exports.leaveStatusEnum = (0, pg_core_1.pgEnum)('leave_status', ['Pending', 'Approved', 'Rejected']);
exports.leaveTypeEnum = (0, pg_core_1.pgEnum)('leave_type', ['Sick', 'Casual', 'Annual', 'Maternity', 'Paternity', 'Other']);
exports.attendance = (0, pg_core_1.pgTable)('attendance', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    date: (0, pg_core_1.date)('date').notNull(),
    checkIn: (0, pg_core_1.timestamp)('check_in'),
    checkOut: (0, pg_core_1.timestamp)('check_out'),
    status: (0, exports.attendanceStatusEnum)('status').default('Present').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
}, (table) => ({
    userDateIdx: (0, pg_core_1.index)('attendance_user_date_idx').on(table.userId, table.date),
    dateIdx: (0, pg_core_1.index)('attendance_date_idx').on(table.date),
}));
// Enhanced Leave Requests with Approval Workflow
exports.leaveRequests = (0, pg_core_1.pgTable)('leave_requests', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    type: (0, exports.leaveTypeEnum)('type').notNull(),
    startDate: (0, pg_core_1.date)('start_date').notNull(),
    endDate: (0, pg_core_1.date)('end_date').notNull(),
    reason: (0, pg_core_1.text)('reason'),
    status: (0, exports.leaveStatusEnum)('status').default('Pending').notNull(),
    // Approval workflow fields
    approvedBy: (0, pg_core_1.uuid)('approved_by').references(() => users_1.users.id, { onDelete: 'set null' }),
    approvedAt: (0, pg_core_1.timestamp)('approved_at'),
    rejectedBy: (0, pg_core_1.uuid)('rejected_by').references(() => users_1.users.id, { onDelete: 'set null' }),
    rejectedAt: (0, pg_core_1.timestamp)('rejected_at'),
    managerNotes: (0, pg_core_1.text)('manager_notes'), // Notes from manager
    hrNotes: (0, pg_core_1.text)('hr_notes'), // Notes from HR
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    userIdx: (0, pg_core_1.index)('leave_requests_user_idx').on(table.userId),
    statusIdx: (0, pg_core_1.index)('leave_requests_status_idx').on(table.status),
    approverIdx: (0, pg_core_1.index)('leave_requests_approver_idx').on(table.approvedBy),
    dateRangeIdx: (0, pg_core_1.index)('leave_requests_date_range_idx').on(table.startDate, table.endDate),
}));
exports.holidays = (0, pg_core_1.pgTable)('holidays', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.varchar)('name', { length: 255 }).notNull(),
    date: (0, pg_core_1.date)('date').notNull(),
    type: (0, pg_core_1.varchar)('type', { length: 50 }),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
}, (table) => ({
    dateIdx: (0, pg_core_1.index)('holidays_date_idx').on(table.date),
}));
