import { pgTable, uuid, varchar, timestamp, date, integer, index, pgEnum } from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', [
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

export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    username: varchar('username', { length: 100 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    firstName: varchar('first_name', { length: 100 }).notNull(),
    lastName: varchar('last_name', { length: 100 }).notNull(),
    role: userRoleEnum('role').notNull(),
    department: varchar('department', { length: 100 }),
    reportingTo: uuid('reporting_to').references((): any => users.id, { onDelete: 'set null' }),
    dateOfJoining: date('date_of_joining').notNull(),
    dateOfBirth: date('date_of_birth').notNull(),
    yearsOfExperience: integer('years_of_experience').notNull().default(0),
    avatar: varchar('avatar', { length: 500 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    emailIdx: index('users_email_idx').on(table.email),
    usernameIdx: index('users_username_idx').on(table.username),
    roleIdx: index('users_role_idx').on(table.role),
    deptIdx: index('users_dept_idx').on(table.department),
    dobIdx: index('users_dob_idx').on(table.dateOfBirth),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
