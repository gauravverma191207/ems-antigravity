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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const chat_1 = require("../db/schema/chat");
const users_1 = require("../db/schema/users");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
let ChatService = class ChatService {
    constructor(db) {
        this.db = db;
    }
    async getConversations(userId) {
        const userConversationIds = await this.db
            .select({ conversationId: chat_1.conversationParticipants.conversationId })
            .from(chat_1.conversationParticipants)
            .where((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.userId, userId));
        if (userConversationIds.length === 0) {
            return [];
        }
        const ids = userConversationIds.map((c) => c.conversationId);
        const userConversations = await this.db
            .select()
            .from(chat_1.conversations)
            .where((0, drizzle_orm_1.inArray)(chat_1.conversations.id, ids))
            .orderBy((0, drizzle_orm_1.desc)(chat_1.conversations.lastMessageAt));
        const enrichedConversations = await Promise.all(userConversations.map(async (conversation) => {
            const participants = await this.db
                .select({
                id: users_1.users.id,
                firstName: users_1.users.firstName,
                lastName: users_1.users.lastName,
                avatar: users_1.users.avatar,
            })
                .from(chat_1.conversationParticipants)
                .innerJoin(users_1.users, (0, drizzle_orm_1.eq)(users_1.users.id, chat_1.conversationParticipants.userId))
                .where((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.conversationId, conversation.id));
            return {
                ...conversation,
                participants,
            };
        }));
        return enrichedConversations;
    }
    async assertParticipant(conversationId, userId) {
        const participant = await this.db
            .select()
            .from(chat_1.conversationParticipants)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.conversationId, conversationId), (0, drizzle_orm_1.eq)(chat_1.conversationParticipants.userId, userId)))
            .limit(1);
        if (participant.length === 0) {
            throw new common_1.ForbiddenException('Not authorized to access this conversation');
        }
    }
    async getConversationById(conversationId, userId) {
        if (userId) {
            await this.assertParticipant(conversationId, userId);
        }
        const [conversation] = await this.db
            .select()
            .from(chat_1.conversations)
            .where((0, drizzle_orm_1.eq)(chat_1.conversations.id, conversationId));
        if (!conversation) {
            throw new common_1.NotFoundException('Conversation not found');
        }
        const participants = await this.db
            .select({
            id: users_1.users.id,
            firstName: users_1.users.firstName,
            lastName: users_1.users.lastName,
            avatar: users_1.users.avatar,
        })
            .from(chat_1.conversationParticipants)
            .innerJoin(users_1.users, (0, drizzle_orm_1.eq)(users_1.users.id, chat_1.conversationParticipants.userId))
            .where((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.conversationId, conversationId));
        return {
            ...conversation,
            participants,
        };
    }
    async getMessages(conversationId, limit = 50, userId) {
        if (userId) {
            await this.assertParticipant(conversationId, userId);
        }
        const rows = await this.db
            .select({
            message: chat_1.messages,
            sender: {
                id: users_1.users.id,
                firstName: users_1.users.firstName,
                lastName: users_1.users.lastName,
                avatar: users_1.users.avatar,
            },
        })
            .from(chat_1.messages)
            .leftJoin(users_1.users, (0, drizzle_orm_1.eq)(users_1.users.id, chat_1.messages.senderId))
            .where((0, drizzle_orm_1.eq)(chat_1.messages.conversationId, conversationId))
            .orderBy((0, drizzle_orm_1.asc)(chat_1.messages.createdAt))
            .limit(limit);
        return rows.map((row) => ({
            ...row.message,
            sender: row.sender,
        }));
    }
    async createConversation(createConversationDto, userId) {
        const participantIds = [...new Set([...createConversationDto.participantIds, userId])];
        const [newConversation] = await this.db
            .insert(chat_1.conversations)
            .values({
            type: (createConversationDto.type || 'direct'),
            name: createConversationDto.name,
            lastMessageAt: new Date(),
        })
            .returning();
        await this.db.insert(chat_1.conversationParticipants).values(participantIds.map((pId) => ({
            conversationId: newConversation.id,
            userId: pId,
        })));
        return this.getConversationById(newConversation.id);
    }
    async createMessage(createMessageDto, userId) {
        await this.assertParticipant(createMessageDto.conversationId, userId);
        const [newMessage] = await this.db
            .insert(chat_1.messages)
            .values({
            conversationId: createMessageDto.conversationId,
            senderId: userId,
            content: createMessageDto.content,
            type: (createMessageDto.type || 'text'),
            attachments: createMessageDto.attachments ? JSON.stringify(createMessageDto.attachments) : null,
            replyToId: createMessageDto.replyToId || null,
        })
            .returning();
        await this.db
            .update(chat_1.conversations)
            .set({ lastMessageAt: new Date() })
            .where((0, drizzle_orm_1.eq)(chat_1.conversations.id, createMessageDto.conversationId));
        // Emit socket event
        // this.chatGateway.server.to(createMessageDto.conversationId).emit('new_message', newMessage);
        return newMessage;
    }
    async deleteConversation(conversationId, userId) {
        const participant = await this.db
            .select()
            .from(chat_1.conversationParticipants)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.conversationId, conversationId), (0, drizzle_orm_1.eq)(chat_1.conversationParticipants.userId, userId)))
            .limit(1);
        if (participant.length === 0) {
            throw new common_1.ForbiddenException('Not authorized to delete this conversation');
        }
        await this.db
            .delete(chat_1.messages)
            .where((0, drizzle_orm_1.eq)(chat_1.messages.conversationId, conversationId));
        await this.db
            .delete(chat_1.conversationParticipants)
            .where((0, drizzle_orm_1.eq)(chat_1.conversationParticipants.conversationId, conversationId));
        await this.db
            .delete(chat_1.conversations)
            .where((0, drizzle_orm_1.eq)(chat_1.conversations.id, conversationId));
        return { message: 'Conversation deleted successfully' };
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], ChatService);
