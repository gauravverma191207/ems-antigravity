import { Controller, Get, Patch, Delete, Param, Query, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('notifications')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.NOTIFICATIONS_VIEW)
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) { }

    @Get()
    getNotifications(
        @CurrentUser() user: any,
        @Query('limit') limit: string,
        @Query('unreadOnly') unreadOnly: string
    ): Promise<any> {
        return this.notificationsService.getNotifications(
            user.userId,
            parseInt(limit || '50'),
            unreadOnly === 'true'
        );
    }

    @Get('unread-count')
    getUnreadCount(@CurrentUser() user: any): Promise<any> {
        return this.notificationsService.getUnreadCount(user.userId).then(count => ({ count }));
    }

    @Patch(':id/read')
    markAsRead(@Param('id') id: string, @CurrentUser() user: any): Promise<any> {
        return this.notificationsService.markAsRead(id, user.userId);
    }

    @Patch('read-all')
    markAllAsRead(@CurrentUser() user: any): Promise<any> {
        return this.notificationsService.markAllAsRead(user.userId).then(() => ({ success: true }));
    }

    @Delete(':id')
    deleteNotification(@Param('id') id: string, @CurrentUser() user: any): Promise<any> {
        return this.notificationsService.deleteNotification(id, user.userId).then(() => ({ success: true }));
    }
}
