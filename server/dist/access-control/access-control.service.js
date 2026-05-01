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
exports.AccessControlService = void 0;
const common_1 = require("@nestjs/common");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
const database_module_1 = require("../database/database.module");
const schema_1 = require("../db/schema");
const permissions_constants_1 = require("./permissions.constants");
let AccessControlService = class AccessControlService {
    constructor(db) {
        this.db = db;
        this.warnedAboutMissingTables = false;
    }
    async onModuleInit() {
        await this.ensureSystemProfiles();
    }
    getPermissionCatalog() {
        return permissions_constants_1.PERMISSION_DEFINITIONS;
    }
    isRootSuperAdmin(user) {
        const configuredRoots = (process.env.SUPERADMIN_USERNAMES || 'admin')
            .split(',')
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);
        const username = user.username?.toLowerCase();
        const email = user.email?.toLowerCase();
        return user.role === 'Admin' && ((username && configuredRoots.includes(username)) ||
            (email && configuredRoots.includes(email)));
    }
    async hasAllPermissions(user, requiredPermissions) {
        if (this.isRootSuperAdmin(user)) {
            return true;
        }
        const permissions = await this.getEffectivePermissionSet(user.userId, user);
        return requiredPermissions.every((permission) => permissions.has(permission));
    }
    async getEffectivePermissions(userId, authUser) {
        const permissionSet = await this.getEffectivePermissionSet(userId, authUser);
        const permissions = permissions_constants_1.ALL_PERMISSION_KEYS.reduce((acc, permission) => {
            acc[permission] = permissionSet.has(permission);
            return acc;
        }, {});
        return {
            isSuperAdmin: authUser ? this.isRootSuperAdmin(authUser) : false,
            permissions,
            permissionKeys: Array.from(permissionSet).sort(),
        };
    }
    async listProfiles() {
        try {
            const profiles = await this.db.select().from(schema_1.accessProfiles).orderBy(schema_1.accessProfiles.name);
            const profilePermissions = await this.db.select().from(schema_1.accessProfilePermissions);
            return profiles.map((profile) => ({
                ...profile,
                permissions: profilePermissions
                    .filter((permission) => permission.profileId === profile.id && permission.enabled)
                    .map((permission) => permission.permissionKey),
            }));
        }
        catch (error) {
            this.warnMissingTables(error);
            return [];
        }
    }
    async createProfile(name, description) {
        const [profile] = await this.db.insert(schema_1.accessProfiles).values({
            name,
            description,
            isSystem: false,
        }).returning();
        return profile;
    }
    async setProfilePermissions(profileId, permissionKeys) {
        const [profile] = await this.db.select().from(schema_1.accessProfiles).where((0, drizzle_orm_1.eq)(schema_1.accessProfiles.id, profileId));
        if (!profile) {
            throw new common_1.NotFoundException('Access profile not found');
        }
        await this.db.delete(schema_1.accessProfilePermissions)
            .where((0, drizzle_orm_1.eq)(schema_1.accessProfilePermissions.profileId, profileId));
        const filteredKeys = this.filterKnownPermissions(permissionKeys);
        if (filteredKeys.length > 0) {
            await this.db.insert(schema_1.accessProfilePermissions).values(filteredKeys.map((permissionKey) => ({
                profileId,
                permissionKey,
                enabled: true,
            })));
        }
        return this.getProfile(profileId);
    }
    async getProfile(profileId) {
        const [profile] = await this.db.select().from(schema_1.accessProfiles).where((0, drizzle_orm_1.eq)(schema_1.accessProfiles.id, profileId));
        if (!profile) {
            throw new common_1.NotFoundException('Access profile not found');
        }
        const permissions = await this.db.select()
            .from(schema_1.accessProfilePermissions)
            .where((0, drizzle_orm_1.eq)(schema_1.accessProfilePermissions.profileId, profileId));
        return {
            ...profile,
            permissions: permissions.filter((permission) => permission.enabled).map((permission) => permission.permissionKey),
        };
    }
    async getUserAccess(userId) {
        const [user] = await this.db.select({
            id: schema_1.users.id,
            username: schema_1.users.username,
            email: schema_1.users.email,
            role: schema_1.users.role,
            firstName: schema_1.users.firstName,
            lastName: schema_1.users.lastName,
        }).from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, userId));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const assignedProfiles = await this.db.select({
            id: schema_1.accessProfiles.id,
            name: schema_1.accessProfiles.name,
            description: schema_1.accessProfiles.description,
        })
            .from(schema_1.userAccessProfiles)
            .innerJoin(schema_1.accessProfiles, (0, drizzle_orm_1.eq)(schema_1.accessProfiles.id, schema_1.userAccessProfiles.profileId))
            .where((0, drizzle_orm_1.eq)(schema_1.userAccessProfiles.userId, userId));
        const overrides = await this.db.select()
            .from(schema_1.userPermissionOverrides)
            .where((0, drizzle_orm_1.eq)(schema_1.userPermissionOverrides.userId, userId));
        const effective = await this.getEffectivePermissions(userId, {
            userId,
            username: user.username,
            email: user.email,
            role: user.role,
        });
        return {
            user,
            profiles: assignedProfiles,
            overrides,
            ...effective,
        };
    }
    async setUserProfiles(userId, profileIds) {
        await this.ensureUserExists(userId);
        await this.db.delete(schema_1.userAccessProfiles).where((0, drizzle_orm_1.eq)(schema_1.userAccessProfiles.userId, userId));
        if (profileIds.length > 0) {
            await this.db.insert(schema_1.userAccessProfiles).values([...new Set(profileIds)].map((profileId) => ({ userId, profileId })));
        }
        return this.getUserAccess(userId);
    }
    async setUserOverrides(userId, overrides) {
        await this.ensureUserExists(userId);
        await this.db.delete(schema_1.userPermissionOverrides).where((0, drizzle_orm_1.eq)(schema_1.userPermissionOverrides.userId, userId));
        const filteredOverrides = overrides.filter((override) => permissions_constants_1.ALL_PERMISSION_KEYS.includes(override.permissionKey) &&
            ['allow', 'deny'].includes(override.effect));
        if (filteredOverrides.length > 0) {
            await this.db.insert(schema_1.userPermissionOverrides).values(filteredOverrides.map((override) => ({
                userId,
                permissionKey: override.permissionKey,
                effect: override.effect,
            })));
        }
        return this.getUserAccess(userId);
    }
    async getEffectivePermissionSet(userId, authUser) {
        const user = authUser?.role ? authUser : await this.getAuthUser(userId);
        if (this.isRootSuperAdmin(user)) {
            return new Set(permissions_constants_1.ALL_PERMISSION_KEYS);
        }
        const permissionSet = new Set(permissions_constants_1.ROLE_PERMISSION_PRESETS[user.role || ''] || []);
        try {
            const profileRows = await this.db.select({ profileId: schema_1.userAccessProfiles.profileId })
                .from(schema_1.userAccessProfiles)
                .where((0, drizzle_orm_1.eq)(schema_1.userAccessProfiles.userId, userId));
            const profileIds = profileRows.map((row) => row.profileId);
            if (profileIds.length > 0) {
                const profilePermissions = await this.db.select()
                    .from(schema_1.accessProfilePermissions)
                    .where((0, drizzle_orm_1.inArray)(schema_1.accessProfilePermissions.profileId, profileIds));
                profilePermissions.forEach((permission) => {
                    if (permission.enabled) {
                        permissionSet.add(permission.permissionKey);
                    }
                });
            }
            const overrides = await this.db.select()
                .from(schema_1.userPermissionOverrides)
                .where((0, drizzle_orm_1.eq)(schema_1.userPermissionOverrides.userId, userId));
            overrides.forEach((override) => {
                if (override.effect === 'deny') {
                    permissionSet.delete(override.permissionKey);
                }
                else {
                    permissionSet.add(override.permissionKey);
                }
            });
        }
        catch (error) {
            this.warnMissingTables(error);
        }
        return permissionSet;
    }
    async getAuthUser(userId) {
        const [user] = await this.db.select({
            id: schema_1.users.id,
            username: schema_1.users.username,
            email: schema_1.users.email,
            role: schema_1.users.role,
        }).from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, userId));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return {
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        };
    }
    async ensureUserExists(userId) {
        const [user] = await this.db.select({ id: schema_1.users.id }).from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, userId));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
    }
    async ensureSystemProfiles() {
        try {
            for (const profile of permissions_constants_1.SYSTEM_ACCESS_PROFILES) {
                await this.db.insert(schema_1.accessProfiles).values({
                    name: profile.name,
                    description: profile.description,
                    isSystem: true,
                }).onConflictDoNothing({ target: schema_1.accessProfiles.name });
                const [storedProfile] = await this.db.select()
                    .from(schema_1.accessProfiles)
                    .where((0, drizzle_orm_1.eq)(schema_1.accessProfiles.name, profile.name));
                if (!storedProfile)
                    continue;
                for (const permissionKey of this.filterKnownPermissions(profile.permissions)) {
                    await this.db.insert(schema_1.accessProfilePermissions).values({
                        profileId: storedProfile.id,
                        permissionKey,
                        enabled: true,
                    }).onConflictDoNothing({
                        target: [schema_1.accessProfilePermissions.profileId, schema_1.accessProfilePermissions.permissionKey],
                    });
                }
            }
        }
        catch (error) {
            this.warnMissingTables(error);
        }
    }
    filterKnownPermissions(permissionKeys) {
        return [...new Set(permissionKeys)].filter((permissionKey) => permissions_constants_1.ALL_PERMISSION_KEYS.includes(permissionKey));
    }
    warnMissingTables(error) {
        if (this.warnedAboutMissingTables)
            return;
        this.warnedAboutMissingTables = true;
        console.warn('[AccessControl] Permission tables are unavailable. Run database migrations to enable configurable access control.', error);
    }
};
exports.AccessControlService = AccessControlService;
exports.AccessControlService = AccessControlService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], AccessControlService);
