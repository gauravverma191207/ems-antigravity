"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meetings = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
// Meetings table
exports.meetings = (0, pg_core_1.pgTable)('meetings', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    title: (0, pg_core_1.text)('title').notNull(),
    description: (0, pg_core_1.text)('description'),
    createdBy: (0, pg_core_1.uuid)('created_by').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    startTime: (0, pg_core_1.timestamp)('start_time').notNull(),
    endTime: (0, pg_core_1.timestamp)('end_time').notNull(),
    location: (0, pg_core_1.text)('location'),
    meetingLink: (0, pg_core_1.text)('meeting_link'),
    attendees: (0, pg_core_1.jsonb)('attendees').$type().notNull().default([]), // Array of user IDs
    rsvpStatus: (0, pg_core_1.jsonb)('rsvp_status').$type().notNull().default({}), // userId -> status
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    createdByIdx: (0, pg_core_1.index)('meetings_created_by_idx').on(table.createdBy),
    startTimeIdx: (0, pg_core_1.index)('meetings_start_time_idx').on(table.startTime),
    endTimeIdx: (0, pg_core_1.index)('meetings_end_time_idx').on(table.endTime),
}));
