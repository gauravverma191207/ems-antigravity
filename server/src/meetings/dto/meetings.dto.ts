import { IsString, IsOptional, IsArray, IsDateString, IsEnum } from 'class-validator';

export class CreateMeetingDto {
    @IsString()
    title!: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsDateString()
    startTime!: string;

    @IsDateString()
    endTime!: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsString()
    meetingLink?: string;

    @IsOptional()
    @IsArray()
    attendees?: string[];
}

export class UpdateMeetingDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsDateString()
    startTime?: string;

    @IsOptional()
    @IsDateString()
    endTime?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsString()
    meetingLink?: string;

    @IsOptional()
    @IsArray()
    attendees?: string[];
}

export class RsvpDto {
    @IsEnum(['accepted', 'declined', 'maybe'])
    status!: 'accepted' | 'declined' | 'maybe';
}
