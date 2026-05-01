import { pgTable, uuid, varchar, text, timestamp, index, pgEnum, boolean } from 'drizzle-orm/pg-core';
import { users } from './users';

export const conversationTypeEnum = pgEnum('conversation_type', ['direct', 'group']);
export const messageTypeEnum = pgEnum('message_type', ['text', 'image', 'file', 'video', 'code', 'pdf']);

// Conversations Table
export const conversations = pgTable('conversations', {
    id: uuid('id').defaultRandom().primaryKey(),
    type: conversationTypeEnum('type').default('direct').notNull(),
    name: varchar('name', { length: 255 }), // For group chats
    lastMessageAt: timestamp('last_message_at').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    lastMessageIdx: index('conversations_last_message_idx').on(table.lastMessageAt),
}));

// Conversation Participants Table
export const conversationParticipants = pgTable('conversation_participants', {
    conversationId: uuid('conversation_id').references(() => conversations.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
    lastReadAt: timestamp('last_read_at').defaultNow(),
}, (table) => ({
    pk: index('conversation_participants_pk').on(table.conversationId, table.userId),
    userIdx: index('conversation_participants_user_idx').on(table.userId),
}));

// Messages Table
export const messages = pgTable('messages', {
    id: uuid('id').defaultRandom().primaryKey(),
    conversationId: uuid('conversation_id').references(() => conversations.id, { onDelete: 'cascade' }).notNull(),
    senderId: uuid('sender_id').references(() => users.id, { onDelete: 'set null' }),
    content: text('content').notNull(),
    type: messageTypeEnum('type').default('text').notNull(),
    attachments: text('attachments'), // JSON string of attachments
    replyToId: uuid('reply_to_id'), // Self-reference handled in application logic or separate FK if strict
    isEdited: boolean('is_edited').default(false).notNull(),
    isDeleted: boolean('is_deleted').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    conversationIdx: index('messages_conversation_idx').on(table.conversationId),
    senderIdx: index('messages_sender_idx').on(table.senderId),
    createdIdx: index('messages_created_idx').on(table.createdAt),
}));

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type ConversationParticipant = typeof conversationParticipants.$inferSelect;
export type NewConversationParticipant = typeof conversationParticipants.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
