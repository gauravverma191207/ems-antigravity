"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messages = exports.conversationParticipants = exports.conversations = exports.messageTypeEnum = exports.conversationTypeEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
exports.conversationTypeEnum = (0, pg_core_1.pgEnum)('conversation_type', ['direct', 'group']);
exports.messageTypeEnum = (0, pg_core_1.pgEnum)('message_type', ['text', 'image', 'file', 'video', 'code', 'pdf']);
// Conversations Table
exports.conversations = (0, pg_core_1.pgTable)('conversations', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    type: (0, exports.conversationTypeEnum)('type').default('direct').notNull(),
    name: (0, pg_core_1.varchar)('name', { length: 255 }), // For group chats
    lastMessageAt: (0, pg_core_1.timestamp)('last_message_at').defaultNow(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    lastMessageIdx: (0, pg_core_1.index)('conversations_last_message_idx').on(table.lastMessageAt),
}));
// Conversation Participants Table
exports.conversationParticipants = (0, pg_core_1.pgTable)('conversation_participants', {
    conversationId: (0, pg_core_1.uuid)('conversation_id').references(() => exports.conversations.id, { onDelete: 'cascade' }).notNull(),
    userId: (0, pg_core_1.uuid)('user_id').references(() => users_1.users.id, { onDelete: 'cascade' }).notNull(),
    joinedAt: (0, pg_core_1.timestamp)('joined_at').defaultNow().notNull(),
    lastReadAt: (0, pg_core_1.timestamp)('last_read_at').defaultNow(),
}, (table) => ({
    pk: (0, pg_core_1.index)('conversation_participants_pk').on(table.conversationId, table.userId),
    userIdx: (0, pg_core_1.index)('conversation_participants_user_idx').on(table.userId),
}));
// Messages Table
exports.messages = (0, pg_core_1.pgTable)('messages', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    conversationId: (0, pg_core_1.uuid)('conversation_id').references(() => exports.conversations.id, { onDelete: 'cascade' }).notNull(),
    senderId: (0, pg_core_1.uuid)('sender_id').references(() => users_1.users.id, { onDelete: 'set null' }),
    content: (0, pg_core_1.text)('content').notNull(),
    type: (0, exports.messageTypeEnum)('type').default('text').notNull(),
    attachments: (0, pg_core_1.text)('attachments'), // JSON string of attachments
    replyToId: (0, pg_core_1.uuid)('reply_to_id'), // Self-reference handled in application logic or separate FK if strict
    isEdited: (0, pg_core_1.boolean)('is_edited').default(false).notNull(),
    isDeleted: (0, pg_core_1.boolean)('is_deleted').default(false).notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at').defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at').defaultNow().notNull(),
}, (table) => ({
    conversationIdx: (0, pg_core_1.index)('messages_conversation_idx').on(table.conversationId),
    senderIdx: (0, pg_core_1.index)('messages_sender_idx').on(table.senderId),
    createdIdx: (0, pg_core_1.index)('messages_created_idx').on(table.createdAt),
}));
