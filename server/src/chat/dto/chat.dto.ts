import { IsString, IsOptional, IsArray, IsEnum, IsUUID } from 'class-validator';

export class CreateConversationDto {
    @IsArray()
    participantIds!: string[];

    @IsOptional()
    @IsString()
    type?: string;

    @IsOptional()
    @IsString()
    name?: string;
}

export class CreateMessageDto {
    @IsUUID()
    conversationId!: string;

    @IsString()
    content!: string;

    @IsOptional()
    @IsString()
    type?: string;

    @IsOptional()
    @IsArray()
    attachments?: any[];

    @IsOptional()
    @IsUUID()
    replyToId?: string;
}
