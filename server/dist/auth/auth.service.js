"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcrypt"));
const database_module_1 = require("../database/database.module");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
const access_control_service_1 = require("../access-control/access-control.service");
let AuthService = class AuthService {
    constructor(db, jwtService, configService, accessControlService) {
        this.db = db;
        this.jwtService = jwtService;
        this.configService = configService;
        this.accessControlService = accessControlService;
    }
    async login(loginDto) {
        const { username, password } = loginDto;
        const [user] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.username, username));
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            username: user.username,
        };
        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken(payload);
        const access = await this.accessControlService.getEffectivePermissions(user.id, {
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        });
        return {
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                department: user.department,
                avatar: user.avatar,
                dateOfBirth: user.dateOfBirth,
                dateOfJoining: user.dateOfJoining,
                yearsOfExperience: user.yearsOfExperience,
                isSuperAdmin: access.isSuperAdmin,
                permissions: access.permissions,
                permissionKeys: access.permissionKeys,
            },
            accessToken,
            refreshToken,
        };
    }
    async refreshToken(refreshTokenDto) {
        try {
            const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });
            const newPayload = {
                sub: payload.sub,
                email: payload.email,
                role: payload.role,
                username: payload.username,
            };
            const accessToken = this.generateAccessToken(newPayload);
            return { accessToken };
        }
        catch (e) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async forgotPassword(forgotPasswordDto) {
        const { username, newPassword } = forgotPasswordDto;
        const [user] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.username, username));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const passwordHash = await bcrypt.hash(newPassword, 10);
        await this.db.update(users_1.users)
            .set({ passwordHash, updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(users_1.users.id, user.id));
        return { success: true, message: 'Password reset successfully' };
    }
    async getMe(userId) {
        const [user] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, userId));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const access = await this.accessControlService.getEffectivePermissions(user.id, {
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        });
        return {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            department: user.department,
            dateOfJoining: user.dateOfJoining,
            dateOfBirth: user.dateOfBirth,
            yearsOfExperience: user.yearsOfExperience,
            avatar: user.avatar,
            reportingTo: user.reportingTo,
            isSuperAdmin: access.isSuperAdmin,
            permissions: access.permissions,
            permissionKeys: access.permissionKeys,
        };
    }
    generateAccessToken(payload) {
        return this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_ACCESS_SECRET'),
            expiresIn: (this.configService.get('JWT_ACCESS_EXPIRY') || '15m'),
        });
    }
    generateRefreshToken(payload) {
        return this.jwtService.sign(payload, {
            secret: this.configService.get('JWT_REFRESH_SECRET'),
            expiresIn: (this.configService.get('JWT_REFRESH_EXPIRY') || '7d'),
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase,
        jwt_1.JwtService,
        config_1.ConfigService,
        access_control_service_1.AccessControlService])
], AuthService);
