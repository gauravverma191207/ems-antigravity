import { pgTable, uuid, date, timestamp, varchar, index, pgEnum, text } from 'drizzle-orm/pg-core';
import { users } from './users';

export const attendanceStatusEnum = pgEnum('attendance_status', ['Present', 'Late', 'Absent']);
export const leaveStatusEnum = pgEnum('leave_status', ['Pending', 'Approved', 'Rejected']);
export const leaveTypeEnum = pgEnum('leave_type', ['Sick', 'Casual', 'Annual', 'Maternity', 'Paternity', 'Other']);

export const attendance = pgTable('attendance', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    date: date('date').notNull(),
    checkIn: timestamp('check_in'),
    checkOut: timestamp('check_out'),
    status: attendanceStatusEnum('status').default('Present').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
    userDateIdx: index('attendance_user_date_idx').on(table.userId, table.date),
    dateIdx: index('attendance_date_idx').on(table.date),
}));

// Enhanced Leave Requests with Approval Workflow
export const leaveRequests = pgTable('leave_requests', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    type: leaveTypeEnum('type').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    reason: text('reason'),
    status: leaveStatusEnum('status').default('Pending').notNull(),
    // Approval workflow fields
    approvedBy: uuid('approved_by').references(() => users.id, { onDelete: 'set null' }),
    approvedAt: timestamp('approved_at'),
    rejectedBy: uuid('rejected_by').references(() => users.id, { onDelete: 'set null' }),
    rejectedAt: timestamp('rejected_at'),
    managerNotes: text('manager_notes'), // Notes from manager
    hrNotes: text('hr_notes'), // Notes from HR
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    userIdx: index('leave_requests_user_idx').on(table.userId),
    statusIdx: index('leave_requests_status_idx').on(table.status),
    approverIdx: index('leave_requests_approver_idx').on(table.approvedBy),
    dateRangeIdx: index('leave_requests_date_range_idx').on(table.startDate, table.endDate),
}));

export const holidays = pgTable('holidays', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    date: date('date').notNull(),
    type: varchar('type', { length: 50 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
    dateIdx: index('holidays_date_idx').on(table.date),
}));

export type Attendance = typeof attendance.$inferSelect;
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type Holiday = typeof holidays.$inferSelect;
