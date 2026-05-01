import { pgTable, uuid, varchar, text, timestamp, boolean, index, pgEnum, primaryKey } from 'drizzle-orm/pg-core';
import { users } from './users';

export const permissionEffectEnum = pgEnum('permission_effect', ['allow', 'deny']);

export const accessProfiles = pgTable('access_profiles', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    description: text('description'),
    isSystem: boolean('is_system').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    nameIdx: index('access_profiles_name_idx').on(table.name),
}));

export const accessProfilePermissions = pgTable('access_profile_permissions', {
    profileId: uuid('profile_id').references(() => accessProfiles.id, { onDelete: 'cascade' }).notNull(),
    permissionKey: varchar('permission_key', { length: 120 }).notNull(),
    enabled: boolean('enabled').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.profileId, table.permissionKey] }),
    permissionIdx: index('access_profile_permissions_key_idx').on(table.permissionKey),
}));

export const userAccessProfiles = pgTable('user_access_profiles', {
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    profileId: uuid('profile_id').references(() => accessProfiles.id, { onDelete: 'cascade' }).notNull(),
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.profileId] }),
    userIdx: index('user_access_profiles_user_idx').on(table.userId),
}));

export const userPermissionOverrides = pgTable('user_permission_overrides', {
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    permissionKey: varchar('permission_key', { length: 120 }).notNull(),
    effect: permissionEffectEnum('effect').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.userId, table.permissionKey] }),
    permissionIdx: index('user_permission_overrides_key_idx').on(table.permissionKey),
}));

export type AccessProfile = typeof accessProfiles.$inferSelect;
export type NewAccessProfile = typeof accessProfiles.$inferInsert;
export type AccessProfilePermission = typeof accessProfilePermissions.$inferSelect;
export type UserAccessProfile = typeof userAccessProfiles.$inferSelect;
export type UserPermissionOverride = typeof userPermissionOverrides.$inferSelect;
