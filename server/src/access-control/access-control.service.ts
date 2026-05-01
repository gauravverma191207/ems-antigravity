import { Injectable, Inject, OnModuleInit, NotFoundException } from '@nestjs/common';
import { eq, inArray } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE } from '../database/database.module';
import * as schema from '../db/schema';
import {
    accessProfiles,
    accessProfilePermissions,
    userAccessProfiles,
    userPermissionOverrides,
    users,
} from '../db/schema';
import {
    ALL_PERMISSION_KEYS,
    PERMISSION_DEFINITIONS,
    ROLE_PERMISSION_PRESETS,
    SYSTEM_ACCESS_PROFILES,
} from './permissions.constants';

interface AuthUserLike {
    userId: string;
    username?: string;
    email?: string;
    role?: string;
}

interface PermissionOverrideInput {
    permissionKey: string;
    effect: 'allow' | 'deny';
}

@Injectable()
export class AccessControlService implements OnModuleInit {
    private warnedAboutMissingTables = false;

    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
    ) { }

    async onModuleInit() {
        await this.ensureSystemProfiles();
    }

    getPermissionCatalog() {
        return PERMISSION_DEFINITIONS;
    }

    isRootSuperAdmin(user: AuthUserLike) {
        const configuredRoots = (process.env.SUPERADMIN_USERNAMES || 'admin')
            .split(',')
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);

        const username = user.username?.toLowerCase();
        const email = user.email?.toLowerCase();

        return user.role === 'Admin' && (
            (username && configuredRoots.includes(username)) ||
            (email && configuredRoots.includes(email))
        );
    }

    async hasAllPermissions(user: AuthUserLike, requiredPermissions: string[]) {
        if (this.isRootSuperAdmin(user)) {
            return true;
        }

        const permissions = await this.getEffectivePermissionSet(user.userId, user);
        return requiredPermissions.every((permission) => permissions.has(permission));
    }

    async getEffectivePermissions(userId: string, authUser?: AuthUserLike) {
        const permissionSet = await this.getEffectivePermissionSet(userId, authUser);
        const permissions = ALL_PERMISSION_KEYS.reduce<Record<string, boolean>>((acc, permission) => {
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
            const profiles = await this.db.select().from(accessProfiles).orderBy(accessProfiles.name);
            const profilePermissions = await this.db.select().from(accessProfilePermissions);

            return profiles.map((profile) => ({
                ...profile,
                permissions: profilePermissions
                    .filter((permission) => permission.profileId === profile.id && permission.enabled)
                    .map((permission) => permission.permissionKey),
            }));
        } catch (error) {
            this.warnMissingTables(error);
            return [];
        }
    }

    async createProfile(name: string, description?: string) {
        const [profile] = await this.db.insert(accessProfiles).values({
            name,
            description,
            isSystem: false,
        }).returning();

        return profile;
    }

    async setProfilePermissions(profileId: string, permissionKeys: string[]) {
        const [profile] = await this.db.select().from(accessProfiles).where(eq(accessProfiles.id, profileId));
        if (!profile) {
            throw new NotFoundException('Access profile not found');
        }

        await this.db.delete(accessProfilePermissions)
            .where(eq(accessProfilePermissions.profileId, profileId));

        const filteredKeys = this.filterKnownPermissions(permissionKeys);
        if (filteredKeys.length > 0) {
            await this.db.insert(accessProfilePermissions).values(
                filteredKeys.map((permissionKey) => ({
                    profileId,
                    permissionKey,
                    enabled: true,
                })),
            );
        }

        return this.getProfile(profileId);
    }

    async getProfile(profileId: string) {
        const [profile] = await this.db.select().from(accessProfiles).where(eq(accessProfiles.id, profileId));
        if (!profile) {
            throw new NotFoundException('Access profile not found');
        }

        const permissions = await this.db.select()
            .from(accessProfilePermissions)
            .where(eq(accessProfilePermissions.profileId, profileId));

        return {
            ...profile,
            permissions: permissions.filter((permission) => permission.enabled).map((permission) => permission.permissionKey),
        };
    }

    async getUserAccess(userId: string) {
        const [user] = await this.db.select({
            id: users.id,
            username: users.username,
            email: users.email,
            role: users.role,
            firstName: users.firstName,
            lastName: users.lastName,
        }).from(users).where(eq(users.id, userId));

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const assignedProfiles = await this.db.select({
            id: accessProfiles.id,
            name: accessProfiles.name,
            description: accessProfiles.description,
        })
            .from(userAccessProfiles)
            .innerJoin(accessProfiles, eq(accessProfiles.id, userAccessProfiles.profileId))
            .where(eq(userAccessProfiles.userId, userId));

        const overrides = await this.db.select()
            .from(userPermissionOverrides)
            .where(eq(userPermissionOverrides.userId, userId));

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

    async setUserProfiles(userId: string, profileIds: string[]) {
        await this.ensureUserExists(userId);
        await this.db.delete(userAccessProfiles).where(eq(userAccessProfiles.userId, userId));

        if (profileIds.length > 0) {
            await this.db.insert(userAccessProfiles).values(
                [...new Set(profileIds)].map((profileId) => ({ userId, profileId })),
            );
        }

        return this.getUserAccess(userId);
    }

    async setUserOverrides(userId: string, overrides: PermissionOverrideInput[]) {
        await this.ensureUserExists(userId);
        await this.db.delete(userPermissionOverrides).where(eq(userPermissionOverrides.userId, userId));

        const filteredOverrides = overrides.filter((override) =>
            ALL_PERMISSION_KEYS.includes(override.permissionKey) &&
            ['allow', 'deny'].includes(override.effect)
        );

        if (filteredOverrides.length > 0) {
            await this.db.insert(userPermissionOverrides).values(
                filteredOverrides.map((override) => ({
                    userId,
                    permissionKey: override.permissionKey,
                    effect: override.effect,
                })),
            );
        }

        return this.getUserAccess(userId);
    }

    private async getEffectivePermissionSet(userId: string, authUser?: AuthUserLike) {
        const user = authUser?.role ? authUser : await this.getAuthUser(userId);
        if (this.isRootSuperAdmin(user)) {
            return new Set(ALL_PERMISSION_KEYS);
        }

        const permissionSet = new Set(ROLE_PERMISSION_PRESETS[user.role || ''] || []);

        try {
            const profileRows = await this.db.select({ profileId: userAccessProfiles.profileId })
                .from(userAccessProfiles)
                .where(eq(userAccessProfiles.userId, userId));

            const profileIds = profileRows.map((row) => row.profileId);
            if (profileIds.length > 0) {
                const profilePermissions = await this.db.select()
                    .from(accessProfilePermissions)
                    .where(inArray(accessProfilePermissions.profileId, profileIds));

                profilePermissions.forEach((permission) => {
                    if (permission.enabled) {
                        permissionSet.add(permission.permissionKey);
                    }
                });
            }

            const overrides = await this.db.select()
                .from(userPermissionOverrides)
                .where(eq(userPermissionOverrides.userId, userId));

            overrides.forEach((override) => {
                if (override.effect === 'deny') {
                    permissionSet.delete(override.permissionKey);
                } else {
                    permissionSet.add(override.permissionKey);
                }
            });
        } catch (error) {
            this.warnMissingTables(error);
        }

        return permissionSet;
    }

    private async getAuthUser(userId: string): Promise<AuthUserLike> {
        const [user] = await this.db.select({
            id: users.id,
            username: users.username,
            email: users.email,
            role: users.role,
        }).from(users).where(eq(users.id, userId));

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        };
    }

    private async ensureUserExists(userId: string) {
        const [user] = await this.db.select({ id: users.id }).from(users).where(eq(users.id, userId));
        if (!user) {
            throw new NotFoundException('User not found');
        }
    }

    private async ensureSystemProfiles() {
        try {
            for (const profile of SYSTEM_ACCESS_PROFILES) {
                await this.db.insert(accessProfiles).values({
                    name: profile.name,
                    description: profile.description,
                    isSystem: true,
                }).onConflictDoNothing({ target: accessProfiles.name });

                const [storedProfile] = await this.db.select()
                    .from(accessProfiles)
                    .where(eq(accessProfiles.name, profile.name));

                if (!storedProfile) continue;

                for (const permissionKey of this.filterKnownPermissions(profile.permissions)) {
                    await this.db.insert(accessProfilePermissions).values({
                        profileId: storedProfile.id,
                        permissionKey,
                        enabled: true,
                    }).onConflictDoNothing({
                        target: [accessProfilePermissions.profileId, accessProfilePermissions.permissionKey],
                    });
                }
            }
        } catch (error) {
            this.warnMissingTables(error);
        }
    }

    private filterKnownPermissions(permissionKeys: string[]) {
        return [...new Set(permissionKeys)].filter((permissionKey) => ALL_PERMISSION_KEYS.includes(permissionKey));
    }

    private warnMissingTables(error: unknown) {
        if (this.warnedAboutMissingTables) return;
        this.warnedAboutMissingTables = true;
        console.warn('[AccessControl] Permission tables are unavailable. Run database migrations to enable configurable access control.', error);
    }
}
