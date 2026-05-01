import { IsString, IsOptional, IsEnum, IsArray, IsUUID, IsBoolean, IsDateString } from 'class-validator';

export class CreateTaskDto {
    @IsString()
    title!: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    priority?: string;

    @IsOptional()
    @IsString()
    project?: string;

    @IsOptional()
    @IsUUID()
    projectId?: string;

    @IsOptional()
    @IsDateString()
    dueDate?: string;

    @IsOptional()
    @IsArray()
    assigneeIds?: string[];

    @IsOptional()
    @IsUUID()
    assigneeId?: string; // Backward compatibility

    @IsOptional()
    @IsArray()
    attachments?: any[];
}

export class UpdateTaskDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    priority?: string;

    @IsOptional()
    @IsString()
    project?: string;

    @IsOptional()
    @IsUUID()
    projectId?: string;

    @IsOptional()
    @IsDateString()
    dueDate?: string;

    @IsOptional()
    @IsArray()
    assigneeIds?: string[];

    @IsOptional()
    @IsUUID()
    assigneeId?: string;
}

export class PinTaskDto {
    @IsBoolean()
    pinned!: boolean;
}

export class CreateCommentDto {
    @IsString()
    content!: string;
}
