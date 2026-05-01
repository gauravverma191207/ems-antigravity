import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { conversations, conversationParticipants, messages } from '../db/schema/chat';
import { users } from '../db/schema/users';
import { eq, and, desc, inArray, asc } from 'drizzle-orm';
import { CreateConversationDto, CreateMessageDto } from './dto/chat.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';

import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
        // private chatGateway: ChatGateway,
    ) { }

    async getConversations(userId: string) {
        const userConversationIds = await this.db
            .select({ conversationId: conversationParticipants.conversationId })
            .from(conversationParticipants)
            .where(eq(conversationParticipants.userId, userId));

        if (userConversationIds.length === 0) {
            return [];
        }

        const ids = userConversationIds.map((c) => c.conversationId);

        const userConversations = await this.db
            .select()
            .from(conversations)
            .where(inArray(conversations.id, ids))
            .orderBy(desc(conversations.lastMessageAt));

        const enrichedConversations = await Promise.all(
            userConversations.map(async (conversation) => {
                const participants = await this.db
                    .select({
                        id: users.id,
                        firstName: users.firstName,
                        lastName: users.lastName,
                        avatar: users.avatar,
                    })
                    .from(conversationParticipants)
                    .innerJoin(users, eq(users.id, conversationParticipants.userId))
                    .where(eq(conversationParticipants.conversationId, conversation.id));

                return {
                    ...conversation,
                    participants,
                };
            })
        );

        return enrichedConversations;
    }

    private async assertParticipant(conversationId: string, userId: string) {
        const participant = await this.db
            .select()
            .from(conversationParticipants)
            .where(
                and(
                    eq(conversationParticipants.conversationId, conversationId),
                    eq(conversationParticipants.userId, userId)
                )
            )
            .limit(1);

        if (participant.length === 0) {
            throw new ForbiddenException('Not authorized to access this conversation');
        }
    }

    async getConversationById(conversationId: string, userId?: string) {
        if (userId) {
            await this.assertParticipant(conversationId, userId);
        }

        const [conversation] = await this.db
            .select()
            .from(conversations)
            .where(eq(conversations.id, conversationId));

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        const participants = await this.db
            .select({
                id: users.id,
                firstName: users.firstName,
                lastName: users.lastName,
                avatar: users.avatar,
            })
            .from(conversationParticipants)
            .innerJoin(users, eq(users.id, conversationParticipants.userId))
            .where(eq(conversationParticipants.conversationId, conversationId));

        return {
            ...conversation,
            participants,
        };
    }

    async getMessages(conversationId: string, limit: number = 50, userId?: string) {
        if (userId) {
            await this.assertParticipant(conversationId, userId);
        }

        const rows = await this.db
            .select({
                message: messages,
                sender: {
                    id: users.id,
                    firstName: users.firstName,
                    lastName: users.lastName,
                    avatar: users.avatar,
                },
            })
            .from(messages)
            .leftJoin(users, eq(users.id, messages.senderId))
            .where(eq(messages.conversationId, conversationId))
            .orderBy(asc(messages.createdAt))
            .limit(limit);

        return rows.map((row) => ({
            ...row.message,
            sender: row.sender,
        }));
    }

    async createConversation(createConversationDto: CreateConversationDto, userId: string) {
        const participantIds = [...new Set([...createConversationDto.participantIds, userId])];

        const [newConversation] = await this.db
            .insert(conversations)
            .values({
                type: (createConversationDto.type || 'direct') as any,
                name: createConversationDto.name,
                lastMessageAt: new Date(),
            })
            .returning();

        await this.db.insert(conversationParticipants).values(
            participantIds.map((pId) => ({
                conversationId: newConversation.id,
                userId: pId,
            }))
        );

        return this.getConversationById(newConversation.id);
    }

    async createMessage(createMessageDto: CreateMessageDto, userId: string) {
        await this.assertParticipant(createMessageDto.conversationId, userId);

        const [newMessage] = await this.db
            .insert(messages)
            .values({
                conversationId: createMessageDto.conversationId,
                senderId: userId,
                content: createMessageDto.content,
                type: (createMessageDto.type || 'text') as any,
                attachments: createMessageDto.attachments ? JSON.stringify(createMessageDto.attachments) : null,
                replyToId: createMessageDto.replyToId || null,
            })
            .returning();

        await this.db
            .update(conversations)
            .set({ lastMessageAt: new Date() })
            .where(eq(conversations.id, createMessageDto.conversationId));

        // Emit socket event
        // this.chatGateway.server.to(createMessageDto.conversationId).emit('new_message', newMessage);

        return newMessage;
    }

    async deleteConversation(conversationId: string, userId: string) {
        const participant = await this.db
            .select()
            .from(conversationParticipants)
            .where(
                and(
                    eq(conversationParticipants.conversationId, conversationId),
                    eq(conversationParticipants.userId, userId)
                )
            )
            .limit(1);

        if (participant.length === 0) {
            throw new ForbiddenException('Not authorized to delete this conversation');
        }

        await this.db
            .delete(messages)
            .where(eq(messages.conversationId, conversationId));

        await this.db
            .delete(conversationParticipants)
            .where(eq(conversationParticipants.conversationId, conversationId));

        await this.db
            .delete(conversations)
            .where(eq(conversations.id, conversationId));

        return { message: 'Conversation deleted successfully' };
    }
}
