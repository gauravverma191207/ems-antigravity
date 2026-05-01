import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { CreateLeaveDto, ApproveRejectLeaveDto } from './dto/leaves.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('leaves')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class LeavesController {
    constructor(private readonly leavesService: LeavesService) { }

    @Get()
    @RequirePermissions(PERMISSIONS.LEAVES_MANAGE)
    findAll(@Query('status') status: string, @Query('userId') userId: string): Promise<any> {
        return this.leavesService.findAll(status, userId);
    }

    @Get('my')
    @RequirePermissions(PERMISSIONS.LEAVES_VIEW)
    findMyLeaves(@CurrentUser() user: any): Promise<any> {
        return this.leavesService.findMyLeaves(user.userId);
    }

    @Get('pending-approvals')
    @RequirePermissions(PERMISSIONS.LEAVES_APPROVE)
    findPendingApprovals(@CurrentUser() user: any): Promise<any> {
        return this.leavesService.findPendingApprovals(user);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.LEAVES_CREATE)
    create(@Body() createLeaveDto: CreateLeaveDto, @CurrentUser() user: any): Promise<any> {
        return this.leavesService.create(createLeaveDto, user);
    }

    @Patch(':id/approve')
    @RequirePermissions(PERMISSIONS.LEAVES_APPROVE)
    approve(@Param('id') id: string, @Body() approveRejectLeaveDto: ApproveRejectLeaveDto, @CurrentUser() user: any): Promise<any> {
        return this.leavesService.approve(id, approveRejectLeaveDto, user);
    }

    @Patch(':id/reject')
    @RequirePermissions(PERMISSIONS.LEAVES_APPROVE)
    reject(@Param('id') id: string, @Body() approveRejectLeaveDto: ApproveRejectLeaveDto, @CurrentUser() user: any): Promise<any> {
        return this.leavesService.reject(id, approveRejectLeaveDto, user);
    }
}
