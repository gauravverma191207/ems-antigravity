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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const bcrypt = __importStar(require("bcrypt"));
const postgres_js_1 = require("drizzle-orm/postgres-js");
let UsersService = class UsersService {
    constructor(db) {
        this.db = db;
    }
    async findAll(search) {
        const managers = (0, drizzle_orm_1.aliasedTable)(users_1.users, 'managers');
        let query = this.db.select({
            id: users_1.users.id,
            email: users_1.users.email,
            username: users_1.users.username,
            firstName: users_1.users.firstName,
            lastName: users_1.users.lastName,
            role: users_1.users.role,
            department: users_1.users.department,
            avatar: users_1.users.avatar,
            dateOfJoining: users_1.users.dateOfJoining,
            dateOfBirth: users_1.users.dateOfBirth,
            yearsOfExperience: users_1.users.yearsOfExperience,
            reportingTo: users_1.users.reportingTo,
            manager: {
                id: managers.id,
                firstName: managers.firstName,
                lastName: managers.lastName,
            }
        })
            .from(users_1.users)
            .leftJoin(managers, (0, drizzle_orm_1.eq)(users_1.users.reportingTo, managers.id));
        if (search) {
            const searchLower = `%${search.toLowerCase()}%`;
            query.where((0, drizzle_orm_1.sql) `lower(${users_1.users.firstName}) LIKE ${searchLower} OR 
            lower(${users_1.users.lastName}) LIKE ${searchLower} OR 
            lower(${users_1.users.email}) LIKE ${searchLower}`);
        }
        return await query;
    }
    async findBirthdaysToday() {
        const today = new Date();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        return await this.db.select({
            id: users_1.users.id,
            firstName: users_1.users.firstName,
            lastName: users_1.users.lastName,
            dateOfBirth: users_1.users.dateOfBirth,
            avatar: users_1.users.avatar,
            department: users_1.users.department,
        }).from(users_1.users).where((0, drizzle_orm_1.sql) `EXTRACT(MONTH FROM ${users_1.users.dateOfBirth}) = ${month} AND EXTRACT(DAY FROM ${users_1.users.dateOfBirth}) = ${day}`);
    }
    async findOne(id) {
        const [user] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, id));
        if (!user) {
            throw new common_1.NotFoundException('User not found');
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
    async create(createUserDto) {
        try {
            const passwordHash = await bcrypt.hash(createUserDto.password, 10);
            const [newUser] = await this.db.insert(users_1.users).values({
                email: createUserDto.email,
                username: createUserDto.username,
                passwordHash,
                firstName: createUserDto.firstName,
                lastName: createUserDto.lastName,
                role: createUserDto.role,
                department: createUserDto.department,
                reportingTo: createUserDto.reportingTo || null,
                dateOfJoining: createUserDto.dateOfJoining,
                dateOfBirth: createUserDto.dateOfBirth,
                yearsOfExperience: createUserDto.yearsOfExperience,
                avatar: createUserDto.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${createUserDto.firstName}`,
            }).returning();
            return newUser;
        }
        catch (error) {
            if (error.code === '23505') {
                throw new common_1.ConflictException('Email or username already exists');
            }
            throw error;
        }
    }
    async update(id, updateUserDto) {
        const updateData = {};
        if (updateUserDto.password) {
            updateData.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
        }
        if (updateUserDto.dateOfBirth)
            updateData.dateOfBirth = updateUserDto.dateOfBirth;
        if (updateUserDto.dateOfJoining)
            updateData.dateOfJoining = updateUserDto.dateOfJoining;
        if (updateUserDto.role)
            updateData.role = updateUserDto.role;
        if (updateUserDto.department)
            updateData.department = updateUserDto.department;
        if (updateUserDto.firstName)
            updateData.firstName = updateUserDto.firstName;
        if (updateUserDto.lastName)
            updateData.lastName = updateUserDto.lastName;
        if (updateUserDto.yearsOfExperience !== undefined)
            updateData.yearsOfExperience = updateUserDto.yearsOfExperience;
        updateData.updatedAt = new Date();
        const [updated] = await this.db.update(users_1.users)
            .set(updateData)
            .where((0, drizzle_orm_1.eq)(users_1.users.id, id))
            .returning();
        if (!updated) {
            throw new common_1.NotFoundException('User not found');
        }
        return updated;
    }
    async assignManager(id, assignManagerDto, currentUserId) {
        void currentUserId;
        // Verify manager exists
        if (assignManagerDto.managerId) {
            const [manager] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, assignManagerDto.managerId));
            if (!manager) {
                throw new common_1.NotFoundException('Manager not found');
            }
        }
        const [updated] = await this.db.update(users_1.users)
            .set({
            reportingTo: assignManagerDto.managerId,
            updatedAt: new Date()
        })
            .where((0, drizzle_orm_1.eq)(users_1.users.id, id))
            .returning();
        if (!updated) {
            throw new common_1.NotFoundException('User not found');
        }
        return updated;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], UsersService);
