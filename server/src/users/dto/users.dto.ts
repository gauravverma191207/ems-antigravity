import { IsString, IsEmail, IsOptional, IsDateString, IsNumber, IsEnum } from 'class-validator';

export class CreateUserDto {
    @IsEmail()
    email!: string;

    @IsString()
    username!: string;

    @IsString()
    password!: string;

    @IsString()
    firstName!: string;

    @IsString()
    lastName!: string;

    @IsString()
    role!: string;

    @IsString()
    department!: string;

    @IsOptional()
    @IsString()
    reportingTo?: string;

    @IsDateString()
    dateOfJoining!: string;

    @IsDateString()
    dateOfBirth!: string;

    @IsOptional()
    @IsNumber()
    yearsOfExperience?: number;

    @IsOptional()
    @IsString()
    avatar?: string;
}

export class UpdateUserDto {
    @IsOptional()
    @IsString()
    password?: string;

    @IsOptional()
    @IsDateString()
    dateOfBirth?: string;

    @IsOptional()
    @IsDateString()
    dateOfJoining?: string;

    @IsOptional()
    @IsString()
    role?: string;

    @IsOptional()
    @IsString()
    department?: string;

    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsNumber()
    yearsOfExperience?: number;
}

export class AssignManagerDto {
    @IsOptional()
    @IsString()
    managerId?: string;
}
