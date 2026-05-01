import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { CreateMeetingDto, UpdateMeetingDto, RsvpDto } from './dto/meetings.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('meetings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.MEETINGS_VIEW)
export class MeetingsController {
    constructor(private readonly meetingsService: MeetingsService) { }

    @Get()
    findAll(@CurrentUser() user: any): Promise<any> {
        return this.meetingsService.findAll(user.userId);
    }

    @Get(':id')
    findOne(@Param('id') id: string): Promise<any> {
        return this.meetingsService.findOne(id);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.MEETINGS_CREATE)
    create(@Body() createMeetingDto: CreateMeetingDto, @CurrentUser() user: any): Promise<any> {
        return this.meetingsService.create(createMeetingDto, user);
    }

    @Patch(':id')
    @RequirePermissions(PERMISSIONS.MEETINGS_UPDATE)
    update(@Param('id') id: string, @Body() updateMeetingDto: UpdateMeetingDto, @CurrentUser() user: any): Promise<any> {
        return this.meetingsService.update(id, updateMeetingDto, user);
    }

    @Delete(':id')
    @RequirePermissions(PERMISSIONS.MEETINGS_DELETE)
    remove(@Param('id') id: string, @CurrentUser() user: any): Promise<any> {
        return this.meetingsService.remove(id, user);
    }

    @Patch(':id/rsvp')
    @RequirePermissions(PERMISSIONS.MEETINGS_RSVP)
    rsvp(@Param('id') id: string, @Body() rsvpDto: RsvpDto, @CurrentUser() user: any): Promise<any> {
        return this.meetingsService.rsvp(id, rsvpDto, user);
    }
}
