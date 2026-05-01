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
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const hrms_1 = require("../db/schema/hrms");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
let AttendanceService = class AttendanceService {
    constructor(db) {
        this.db = db;
    }
    async getTodayAttendance(userId) {
        const today = new Date().toISOString().split('T')[0];
        const [record] = await this.db.select()
            .from(hrms_1.attendance)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(hrms_1.attendance.userId, userId), (0, drizzle_orm_1.eq)(hrms_1.attendance.date, today)));
        return record || null;
    }
    async checkIn(userId) {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        const existingRecord = await this.getTodayAttendance(userId);
        if (existingRecord) {
            throw new common_1.BadRequestException('Already checked in for today');
        }
        const [newRecord] = await this.db.insert(hrms_1.attendance)
            .values({
            userId,
            date: today,
            checkIn: now,
            status: 'Present'
        })
            .returning();
        return newRecord;
    }
    async checkOut(userId) {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();
        const existingRecord = await this.getTodayAttendance(userId);
        if (!existingRecord) {
            throw new common_1.BadRequestException('No check-in record found for today');
        }
        if (existingRecord.checkOut) {
            throw new common_1.BadRequestException('Already checked out for today');
        }
        const [updatedRecord] = await this.db.update(hrms_1.attendance)
            .set({
            checkOut: now
        })
            .where((0, drizzle_orm_1.eq)(hrms_1.attendance.id, existingRecord.id))
            .returning();
        return updatedRecord;
    }
    async getStats(userId) {
        // Placeholder for stats logic if needed later
        return {
            daysPresent: 0,
            daysAbsent: 0,
            daysLate: 0
        };
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], AttendanceService);
