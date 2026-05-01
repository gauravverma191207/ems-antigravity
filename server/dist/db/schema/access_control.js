"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userPermissionOverrides = exports.userAccessProfiles = exports.accessProfilePermissions = exports.accessProfiles = exports.permissionEffectEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
exports.permissionEffectEnum = (0, pg_core_1.pgEnum)('permission_effect', ['allow', 'deny']);
exports.accessProfiles = (0, pg_core_1.pgTable)('access_profiles', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    name: (0, pg_core_1.varchar)('name', { length: 100 }).notNull().unique(),
    description: (0, pg_core_1.text)('description'),
    isSystem: (0, pg_core_1.boolean)('is_system').default(false).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    nameIdx: (0, pg_core_1.index)('access_profiles_name_idx').on(table.name),
}));
exports.accessProfilePermissions = (0, pg_core_1.pgTable)('access_profile_permissions', {
    profileId: (0, pg_core_1.uuid)('profile_id').references(() => exports.accessProfiles.id, { onDelete: 'cascade' }).notNull(),
    permissionKey: (0, pg_core_1.varchar)('permission_key', { length: 120 }).notNull(),
    enabled: (0, pg_core_1.boolean)('enabled').default(true).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [table.profileId, table.permissionKey] }),
    permissionIdx: (0, pg_core_1.index)('access_profile_permissions_key_idx').on(table.permissionKey),
}));
exports.userAccessProfiles = (0, pg_core_1.pgTable)('user_access_profiles', {
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    profileId: (0, pg_core_1.uuid)('profile_id').references(() => exports.accessProfiles.id, { onDelete: 'cascade' }).notNull(),
    assignedAt: (0, pg_core_1.timestamp)('assigned_at').defaultNow().notNull(),
}, (table) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [table.userId, table.profileId] }),
    userIdx: (0, pg_core_1.index)('user_access_profiles_user_idx').on(table.userId),
}));
exports.userPermissionOverrides = (0, pg_core_1.pgTable)('user_permission_overrides', {
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    permissionKey: (0, pg_core_1.varchar)('permission_key', { length: 120 }).notNull(),
    effect: (0, exports.permissionEffectEnum)('effect').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    pk: (0, pg_core_1.primaryKey)({ columns: [table.userId, table.permissionKey] }),
    permissionIdx: (0, pg_core_1.index)('user_permission_overrides_key_idx').on(table.permissionKey),
}));
