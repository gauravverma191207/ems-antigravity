import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { attendance } from '../db/schema/hrms';
import { eq, and } from 'drizzle-orm';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';

@Injectable()
export class AttendanceService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
    ) { }

    async getTodayAttendance(userId: string) {
        const today = new Date().toISOString().split('T')[0];

        const [record] = await this.db.select()
            .from(attendance)
            .where(and(
                eq(attendance.userId, userId),
                eq(attendance.date, today)
            ));

        return record || null;
    }

    async checkIn(userId: string) {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();

        const existingRecord = await this.getTodayAttendance(userId);

        if (existingRecord) {
            throw new BadRequestException('Already checked in for today');
        }

        const [newRecord] = await this.db.insert(attendance)
            .values({
                userId,
                date: today,
                checkIn: now,
                status: 'Present'
            })
            .returning();

        return newRecord;
    }

    async checkOut(userId: string) {
        const today = new Date().toISOString().split('T')[0];
        const now = new Date();

        const existingRecord = await this.getTodayAttendance(userId);

        if (!existingRecord) {
            throw new BadRequestException('No check-in record found for today');
        }

        if (existingRecord.checkOut) {
            throw new BadRequestException('Already checked out for today');
        }

        const [updatedRecord] = await this.db.update(attendance)
            .set({
                checkOut: now
            })
            .where(eq(attendance.id, existingRecord.id))
            .returning();

        return updatedRecord;
    }

    async getStats(userId: string) {
        // Placeholder for stats logic if needed later
        return {
            daysPresent: 0,
            daysAbsent: 0,
            daysLate: 0
        };
    }
}
