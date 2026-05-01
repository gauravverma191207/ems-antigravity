"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.users = exports.userRoleEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.userRoleEnum = (0, pg_core_1.pgEnum)('user_role', [
    'Frontend Developer',
    'Backend Developer',
    'Lead Software Engineer',
    'Business Analyst',
    'Lead Business Analyst',
    'HR',
    'Lead HR',
    'CEO',
    'CTO',
    'Tester',
    'Admin'
]);
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    email: (0, pg_core_1.varchar)('email', { length: 255 }).notNull().unique(),
    username: (0, pg_core_1.varchar)('username', { length: 100 }).notNull().unique(),
    passwordHash: (0, pg_core_1.varchar)('password_hash', { length: 255 }).notNull(),
    firstName: (0, pg_core_1.varchar)('first_name', { length: 100 }).notNull(),
    lastName: (0, pg_core_1.varchar)('last_name', { length: 100 }).notNull(),
    role: (0, exports.userRoleEnum)('role').notNull(),
    department: (0, pg_core_1.varchar)('department', { length: 100 }),
    reportingTo: (0, pg_core_1.uuid)('reporting_to').references(() => exports.users.id, { onDelete: 'set null' }),
    dateOfJoining: (0, pg_core_1.date)('date_of_joining').notNull(),
    dateOfBirth: (0, pg_core_1.date)('date_of_birth').notNull(),
    yearsOfExperience: (0, pg_core_1.integer)('years_of_experience').notNull().default(0),
    avatar: (0, pg_core_1.varchar)('avatar', { length: 500 }),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    emailIdx: (0, pg_core_1.index)('users_email_idx').on(table.email),
    usernameIdx: (0, pg_core_1.index)('users_username_idx').on(table.username),
    roleIdx: (0, pg_core_1.index)('users_role_idx').on(table.role),
    deptIdx: (0, pg_core_1.index)('users_dept_idx').on(table.department),
    dobIdx: (0, pg_core_1.index)('users_dob_idx').on(table.dateOfBirth),
}));
