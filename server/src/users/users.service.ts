import { Injectable, Inject, NotFoundException, ConflictException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { users } from '../db/schema/users';
import { eq, sql, aliasedTable } from 'drizzle-orm';
import { CreateUserDto, UpdateUserDto, AssignManagerDto } from './dto/users.dto';
import * as bcrypt from 'bcrypt';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';

@Injectable()
export class UsersService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
    ) { }

    async findAll(search?: string) {
        const managers = aliasedTable(users, 'managers');

        let query = this.db.select({
            id: users.id,
            email: users.email,
            username: users.username,
            firstName: users.firstName,
            lastName: users.lastName,
            role: users.role,
            department: users.department,
            avatar: users.avatar,
            dateOfJoining: users.dateOfJoining,
            dateOfBirth: users.dateOfBirth,
            yearsOfExperience: users.yearsOfExperience,
            reportingTo: users.reportingTo,
            manager: {
                id: managers.id,
                firstName: managers.firstName,
                lastName: managers.lastName,
            }
        })
            .from(users)
            .leftJoin(managers, eq(users.reportingTo, managers.id));

        if (search) {
            const searchLower = `%${search.toLowerCase()}%`;
            query.where(
                sql`lower(${users.firstName}) LIKE ${searchLower} OR 
            lower(${users.lastName}) LIKE ${searchLower} OR 
            lower(${users.email}) LIKE ${searchLower}`
            );
        }

        return await query;
    }

    async findBirthdaysToday() {
        const today = new Date();
        const month = today.getMonth() + 1;
        const day = today.getDate();

        return await this.db.select({
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            dateOfBirth: users.dateOfBirth,
            avatar: users.avatar,
            department: users.department,
        }).from(users).where(
            sql`EXTRACT(MONTH FROM ${users.dateOfBirth}) = ${month} AND EXTRACT(DAY FROM ${users.dateOfBirth}) = ${day}`
        );
    }

    async findOne(id: string) {
        const [user] = await this.db.select().from(users).where(eq(users.id, id));

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            department: user.department,
            avatar: user.avatar,
            dateOfJoining: user.dateOfJoining,
            dateOfBirth: user.dateOfBirth,
            yearsOfExperience: user.yearsOfExperience,
            reportingTo: user.reportingTo,
        };
    }

    async create(createUserDto: CreateUserDto) {
        try {
            const passwordHash = await bcrypt.hash(createUserDto.password, 10);

            const [newUser] = await this.db.insert(users).values({
                email: createUserDto.email,
                username: createUserDto.username,
                passwordHash,
                firstName: createUserDto.firstName,
                lastName: createUserDto.lastName,
                role: createUserDto.role as any,
                department: createUserDto.department,
                reportingTo: createUserDto.reportingTo || null,
                dateOfJoining: createUserDto.dateOfJoining,
                dateOfBirth: createUserDto.dateOfBirth,
                yearsOfExperience: createUserDto.yearsOfExperience,
                avatar: createUserDto.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${createUserDto.firstName}`,
            }).returning();

            return newUser;
        } catch (error: any) {
            if (error.code === '23505') {
                throw new ConflictException('Email or username already exists');
            }
            throw error;
        }
    }

    async update(id: string, updateUserDto: UpdateUserDto) {
        const updateData: any = {};

        if (updateUserDto.password) {
            updateData.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
        }
        if (updateUserDto.dateOfBirth) updateData.dateOfBirth = updateUserDto.dateOfBirth;
        if (updateUserDto.dateOfJoining) updateData.dateOfJoining = updateUserDto.dateOfJoining;
        if (updateUserDto.role) updateData.role = updateUserDto.role;
        if (updateUserDto.department) updateData.department = updateUserDto.department;
        if (updateUserDto.firstName) updateData.firstName = updateUserDto.firstName;
        if (updateUserDto.lastName) updateData.lastName = updateUserDto.lastName;
        if (updateUserDto.yearsOfExperience !== undefined) updateData.yearsOfExperience = updateUserDto.yearsOfExperience;

        updateData.updatedAt = new Date();

        const [updated] = await this.db.update(users)
            .set(updateData)
            .where(eq(users.id, id))
            .returning();

        if (!updated) {
            throw new NotFoundException('User not found');
        }

        return updated;
    }

    async assignManager(id: string, assignManagerDto: AssignManagerDto, currentUserId: string) {
        void currentUserId;

        // Verify manager exists
        if (assignManagerDto.managerId) {
            const [manager] = await this.db.select().from(users).where(eq(users.id, assignManagerDto.managerId));
            if (!manager) {
                throw new NotFoundException('Manager not found');
            }
        }

        const [updated] = await this.db.update(users)
            .set({
                reportingTo: assignManagerDto.managerId,
                updatedAt: new Date()
            })
            .where(eq(users.id, id))
            .returning();

        if (!updated) {
            throw new NotFoundException('User not found');
        }

        return updated;
    }
}
