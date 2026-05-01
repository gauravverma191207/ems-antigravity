import { Injectable, Inject, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DRIZZLE } from '../database/database.module';
import { users } from '../db/schema/users';
import { eq } from 'drizzle-orm';
import { LoginDto, RefreshTokenDto, ForgotPasswordDto } from './dto/auth.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { AccessControlService } from '../access-control/access-control.service';

@Injectable()
export class AuthService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
        private jwtService: JwtService,
        private configService: ConfigService,
        private accessControlService: AccessControlService,
    ) { }

    async login(loginDto: LoginDto) {
        const { username, password } = loginDto;

        const [user] = await this.db.select().from(users).where(eq(users.username, username));

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            throw new UnauthorizedException('Invalid credentials');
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

    async refreshToken(refreshTokenDto: RefreshTokenDto) {
        try {
            const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            });

            const newPayload = {
                sub: payload.sub,
                email: payload.email,
                role: payload.role,
                username: payload.username,
            };

            const accessToken = this.generateAccessToken(newPayload);

            return { accessToken };
        } catch (e) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
        const { username, newPassword } = forgotPasswordDto;

        const [user] = await this.db.select().from(users).where(eq(users.username, username));

        if (!user) {
            throw new NotFoundException('User not found');
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);

        await this.db.update(users)
            .set({ passwordHash, updatedAt: new Date() })
            .where(eq(users.id, user.id));

        return { success: true, message: 'Password reset successfully' };
    }

    async getMe(userId: string) {
        const [user] = await this.db.select().from(users).where(eq(users.id, userId));

        if (!user) {
            throw new NotFoundException('User not found');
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

    private generateAccessToken(payload: any) {
        return this.jwtService.sign(payload, {
            secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
            expiresIn: (this.configService.get<string>('JWT_ACCESS_EXPIRY') || '15m') as any,
        });
    }

    private generateRefreshToken(payload: any) {
        return this.jwtService.sign(payload, {
            secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRY') || '7d') as any,
        });
    }
}
