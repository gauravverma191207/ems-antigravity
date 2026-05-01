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
exports.MeetingsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const meetings_1 = require("../db/schema/meetings");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
const notifications_service_1 = require("../notifications/notifications.service");
let MeetingsService = class MeetingsService {
    constructor(db, notificationsService) {
        this.db = db;
        this.notificationsService = notificationsService;
    }
    async findAll(userId) {
        return await this.db
            .select()
            .from(meetings_1.meetings)
            .where((0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(meetings_1.meetings.createdBy, userId), (0, drizzle_orm_1.sql) `${meetings_1.meetings.attendees}::jsonb @> ${drizzle_orm_1.sql.raw(`'["${userId}"]'::jsonb`)}`));
    }
    async findOne(id) {
        const [meeting] = await this.db.select().from(meetings_1.meetings).where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id));
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found');
        }
        return meeting;
    }
    async create(createMeetingDto, user) {
        const [newMeeting] = await this.db
            .insert(meetings_1.meetings)
            .values({
            title: createMeetingDto.title,
            description: createMeetingDto.description,
            createdBy: user.userId,
            startTime: new Date(createMeetingDto.startTime),
            endTime: new Date(createMeetingDto.endTime),
            location: createMeetingDto.location,
            meetingLink: createMeetingDto.meetingLink,
            attendees: createMeetingDto.attendees ? [...new Set(createMeetingDto.attendees)] : [], // Dedupe attendees
        })
            .returning();
        // Fetch creator details for notification
        const [creator] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        if (createMeetingDto.attendees && createMeetingDto.attendees.length > 0) {
            for (const attendeeId of createMeetingDto.attendees) {
                if (attendeeId && attendeeId !== user.userId) {
                    await this.notificationsService.createNotification(attendeeId, 'meeting', 'Meeting Scheduled 📅', `${creator.firstName} ${creator.lastName} scheduled "${createMeetingDto.title}" on ${new Date(createMeetingDto.startTime).toLocaleString()}`, {
                        meetingId: newMeeting.id,
                        title: createMeetingDto.title,
                        startTime: createMeetingDto.startTime,
                        endTime: createMeetingDto.endTime
                    });
                }
            }
        }
        return newMeeting;
    }
    async update(id, updateMeetingDto, user) {
        console.log(`[MeetingsService] Updating meeting ${id} by user ${user.userId}`);
        const [existingMeeting] = await this.db.select().from(meetings_1.meetings).where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id));
        if (!existingMeeting) {
            throw new common_1.NotFoundException('Meeting not found');
        }
        if (existingMeeting.createdBy !== user.userId) {
            throw new common_1.ForbiddenException('Only the meeting creator can update this meeting');
        }
        const [updatedMeeting] = await this.db
            .update(meetings_1.meetings)
            .set({
            title: updateMeetingDto.title,
            description: updateMeetingDto.description,
            startTime: updateMeetingDto.startTime ? new Date(updateMeetingDto.startTime) : undefined,
            endTime: updateMeetingDto.endTime ? new Date(updateMeetingDto.endTime) : undefined,
            location: updateMeetingDto.location,
            meetingLink: updateMeetingDto.meetingLink,
            attendees: [...new Set(updateMeetingDto.attendees)], // Dedupe attendees
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id))
            .returning();
        console.log(`[MeetingsService] Meeting updated: ${updatedMeeting.id}`);
        // Fetch creator details for notification
        const [creator] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        if (!creator) {
            console.error(`[MeetingsService] Creator not found for user ID: ${user.userId}`);
            // Don't throw, just skip notification or handle gracefully
            return updatedMeeting;
        }
        if (updatedMeeting.attendees && updatedMeeting.attendees.length > 0) {
            console.log(`[MeetingsService] Sending notifications to ${updatedMeeting.attendees.length} attendees`);
            for (const attendeeId of updatedMeeting.attendees) {
                if (attendeeId && attendeeId !== user.userId) {
                    try {
                        await this.notificationsService.createNotification(attendeeId, 'meeting', 'Meeting Updated 📝', `${creator.firstName} ${creator.lastName} updated "${updatedMeeting.title}"`, {
                            meetingId: updatedMeeting.id,
                            title: updatedMeeting.title,
                            startTime: updatedMeeting.startTime.toISOString(),
                            endTime: updatedMeeting.endTime.toISOString()
                        });
                    }
                    catch (err) {
                        console.error(`[MeetingsService] Failed to send notification to ${attendeeId}:`, err);
                    }
                }
            }
        }
        return updatedMeeting;
    }
    async remove(id, user) {
        const [existingMeeting] = await this.db.select().from(meetings_1.meetings).where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id));
        if (!existingMeeting) {
            throw new common_1.NotFoundException('Meeting not found');
        }
        if (existingMeeting.createdBy !== user.userId) {
            throw new common_1.ForbiddenException('Only the meeting creator can delete this meeting');
        }
        await this.db.delete(meetings_1.meetings).where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id));
        // Fetch creator details for notification
        const [creator] = await this.db.select().from(users_1.users).where((0, drizzle_orm_1.eq)(users_1.users.id, user.userId));
        if (existingMeeting.attendees && existingMeeting.attendees.length > 0) {
            for (const attendeeId of existingMeeting.attendees) {
                if (attendeeId !== user.userId) {
                    await this.notificationsService.createNotification(attendeeId, 'meeting', 'Meeting Cancelled ❌', `${creator.firstName} ${creator.lastName} cancelled "${existingMeeting.title}"`, {
                        meetingId: existingMeeting.id,
                        title: existingMeeting.title
                    });
                }
            }
        }
        return { success: true };
    }
    async rsvp(id, rsvpDto, user) {
        const [meeting] = await this.db.select().from(meetings_1.meetings).where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id));
        if (!meeting) {
            throw new common_1.NotFoundException('Meeting not found');
        }
        if (!meeting.attendees.includes(user.userId) && meeting.createdBy !== user.userId) {
            throw new common_1.ForbiddenException('Not authorized to RSVP to this meeting');
        }
        const updatedRsvpStatus = {
            ...(meeting.rsvpStatus || {}),
            [user.userId]: rsvpDto.status
        };
        const [updatedMeeting] = await this.db
            .update(meetings_1.meetings)
            .set({
            rsvpStatus: updatedRsvpStatus,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(meetings_1.meetings.id, id))
            .returning();
        return updatedMeeting;
    }
};
exports.MeetingsService = MeetingsService;
exports.MeetingsService = MeetingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase,
        notifications_service_1.NotificationsService])
], MeetingsService);
