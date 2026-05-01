import { pgTable, uuid, text, timestamp, jsonb, index } from 'drizzle-orm/pg-core';
import { users } from './users';

// Meetings table
export const meetings = pgTable('meetings', {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    description: text('description'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    startTime: timestamp('start_time').notNull(),
    endTime: timestamp('end_time').notNull(),
    location: text('location'),
    meetingLink: text('meeting_link'),
    attendees: jsonb('attendees').$type<string[]>().notNull().default([]), // Array of user IDs
    rsvpStatus: jsonb('rsvp_status').$type<Record<string, 'accepted' | 'declined' | 'maybe' | 'pending'>>().notNull().default({}), // userId -> status
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    createdByIdx: index('meetings_created_by_idx').on(table.createdBy),
    startTimeIdx: index('meetings_start_time_idx').on(table.startTime),
    endTimeIdx: index('meetings_end_time_idx').on(table.endTime),
}));
