import { Injectable, Inject, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { meetings } from '../db/schema/meetings';
import { users } from '../db/schema/users';
import { eq, or, sql } from 'drizzle-orm';
import { CreateMeetingDto, UpdateMeetingDto, RsvpDto } from './dto/meetings.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class MeetingsService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
        private notificationsService: NotificationsService,
    ) { }

    async findAll(userId: string) {
        return await this.db
            .select()
            .from(meetings)
            .where(
                or(
                    eq(meetings.createdBy, userId),
                    sql`${meetings.attendees}::jsonb @> ${sql.raw(`'["${userId}"]'::jsonb`)}`
                )
            );
    }

    async findOne(id: string) {
        const [meeting] = await this.db.select().from(meetings).where(eq(meetings.id, id));

        if (!meeting) {
            throw new NotFoundException('Meeting not found');
        }

        return meeting;
    }

    async create(createMeetingDto: CreateMeetingDto, user: any) {
        const [newMeeting] = await this.db
            .insert(meetings)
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
        const [creator] = await this.db.select().from(users).where(eq(users.id, user.userId));

        if (createMeetingDto.attendees && createMeetingDto.attendees.length > 0) {
            for (const attendeeId of createMeetingDto.attendees) {
                if (attendeeId && attendeeId !== user.userId) {
                    await this.notificationsService.createNotification(
                        attendeeId,
                        'meeting',
                        'Meeting Scheduled 📅',
                        `${creator.firstName} ${creator.lastName} scheduled "${createMeetingDto.title}" on ${new Date(createMeetingDto.startTime).toLocaleString()}`,
                        {
                            meetingId: newMeeting.id,
                            title: createMeetingDto.title,
                            startTime: createMeetingDto.startTime,
                            endTime: createMeetingDto.endTime
                        }
                    );
                }
            }
        }

        return newMeeting;
    }

    async update(id: string, updateMeetingDto: UpdateMeetingDto, user: any) {
        console.log(`[MeetingsService] Updating meeting ${id} by user ${user.userId}`);
        const [existingMeeting] = await this.db.select().from(meetings).where(eq(meetings.id, id));

        if (!existingMeeting) {
            throw new NotFoundException('Meeting not found');
        }

        if (existingMeeting.createdBy !== user.userId) {
            throw new ForbiddenException('Only the meeting creator can update this meeting');
        }

        const [updatedMeeting] = await this.db
            .update(meetings)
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
            .where(eq(meetings.id, id))
            .returning();

        console.log(`[MeetingsService] Meeting updated: ${updatedMeeting.id}`);

        // Fetch creator details for notification
        const [creator] = await this.db.select().from(users).where(eq(users.id, user.userId));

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
                        await this.notificationsService.createNotification(
                            attendeeId,
                            'meeting',
                            'Meeting Updated 📝',
                            `${creator.firstName} ${creator.lastName} updated "${updatedMeeting.title}"`,
                            {
                                meetingId: updatedMeeting.id,
                                title: updatedMeeting.title,
                                startTime: updatedMeeting.startTime.toISOString(),
                                endTime: updatedMeeting.endTime.toISOString()
                            }
                        );
                    } catch (err) {
                        console.error(`[MeetingsService] Failed to send notification to ${attendeeId}:`, err);
                    }
                }
            }
        }

        return updatedMeeting;
    }

    async remove(id: string, user: any) {
        const [existingMeeting] = await this.db.select().from(meetings).where(eq(meetings.id, id));

        if (!existingMeeting) {
            throw new NotFoundException('Meeting not found');
        }

        if (existingMeeting.createdBy !== user.userId) {
            throw new ForbiddenException('Only the meeting creator can delete this meeting');
        }

        await this.db.delete(meetings).where(eq(meetings.id, id));

        // Fetch creator details for notification
        const [creator] = await this.db.select().from(users).where(eq(users.id, user.userId));

        if (existingMeeting.attendees && existingMeeting.attendees.length > 0) {
            for (const attendeeId of existingMeeting.attendees) {
                if (attendeeId !== user.userId) {
                    await this.notificationsService.createNotification(
                        attendeeId,
                        'meeting',
                        'Meeting Cancelled ❌',
                        `${creator.firstName} ${creator.lastName} cancelled "${existingMeeting.title}"`,
                        {
                            meetingId: existingMeeting.id,
                            title: existingMeeting.title
                        }
                    );
                }
            }
        }

        return { success: true };
    }

    async rsvp(id: string, rsvpDto: RsvpDto, user: any) {
        const [meeting] = await this.db.select().from(meetings).where(eq(meetings.id, id));

        if (!meeting) {
            throw new NotFoundException('Meeting not found');
        }

        if (!meeting.attendees.includes(user.userId) && meeting.createdBy !== user.userId) {
            throw new ForbiddenException('Not authorized to RSVP to this meeting');
        }

        const updatedRsvpStatus = {
            ...(meeting.rsvpStatus || {}),
            [user.userId]: rsvpDto.status
        };

        const [updatedMeeting] = await this.db
            .update(meetings)
            .set({
                rsvpStatus: updatedRsvpStatus,
                updatedAt: new Date(),
            })
            .where(eq(meetings.id, id))
            .returning();

        return updatedMeeting;
    }
}
