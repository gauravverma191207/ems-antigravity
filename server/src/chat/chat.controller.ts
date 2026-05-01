import { Controller, Get, Post, Body, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto, CreateMessageDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('chat')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.CHAT_VIEW)
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @Get('conversations')
    getConversations(@CurrentUser() user: any): Promise<any> {
        console.log('ChatController.getConversations called with user:', user);
        return this.chatService.getConversations(user.userId);
    }

    @Get('conversations/:id')
    async getConversation(@Param('id') id: string, @CurrentUser() user: any) {
        return this.chatService.getConversationById(id, user.userId);
    }

    @Get('conversations/:id/messages')
    getMessages(@Param('id') id: string, @Query('limit') limit: number, @CurrentUser() user: any): Promise<any> {
        return this.chatService.getMessages(id, limit, user.userId);
    }

    @Post('conversations')
    @RequirePermissions(PERMISSIONS.CHAT_CREATE)
    createConversation(@Body() createConversationDto: CreateConversationDto, @CurrentUser() user: any): Promise<any> {
        return this.chatService.createConversation(createConversationDto, user.userId);
    }

    @Post('messages')
    @RequirePermissions(PERMISSIONS.CHAT_SEND)
    createMessage(@Body() createMessageDto: CreateMessageDto, @CurrentUser() user: any): Promise<any> {
        return this.chatService.createMessage(createMessageDto, user.userId);
    }

    @Delete('conversations/:id')
    @RequirePermissions(PERMISSIONS.CHAT_DELETE)
    deleteConversation(@Param('id') id: string, @CurrentUser() user: any): Promise<any> {
        return this.chatService.deleteConversation(id, user.userId);
    }
}
