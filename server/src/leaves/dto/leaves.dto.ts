import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';

export class CreateLeaveDto {
    @IsEnum(['Sick', 'Casual', 'Annual', 'Maternity', 'Paternity', 'Other'])
    type!: 'Sick' | 'Casual' | 'Annual' | 'Maternity' | 'Paternity' | 'Other';

    @IsDateString()
    startDate!: string;

    @IsDateString()
    endDate!: string;

    @IsOptional()
    @IsString()
    reason?: string;
}

export class ApproveRejectLeaveDto {
    @IsOptional()
    @IsString()
    notes?: string;
}
