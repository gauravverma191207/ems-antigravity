import { Controller, Get, Post, UseGuards, Body } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('attendance')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AttendanceController {
    constructor(private readonly attendanceService: AttendanceService) { }

    @Get('today')
    @RequirePermissions(PERMISSIONS.ATTENDANCE_VIEW)
    async getToday(@CurrentUser() user: any) {
        return this.attendanceService.getTodayAttendance(user.userId);
    }

    @Post('check-in')
    @RequirePermissions(PERMISSIONS.ATTENDANCE_CHECK)
    async checkIn(@CurrentUser() user: any) {
        return this.attendanceService.checkIn(user.userId);
    }

    @Post('check-out')
    @RequirePermissions(PERMISSIONS.ATTENDANCE_CHECK)
    async checkOut(@CurrentUser() user: any) {
        return this.attendanceService.checkOut(user.userId);
    }
}
