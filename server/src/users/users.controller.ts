import { Controller, Get, Post, Body, Patch, Param, Put, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto, AssignManagerDto } from './dto/users.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    @RequirePermissions(PERMISSIONS.USERS_VIEW)
    findAll(@Query('search') search: string): Promise<any> {
        return this.usersService.findAll(search);
    }

    @Get('birthdays/today')
    @RequirePermissions(PERMISSIONS.DASHBOARD_VIEW)
    findBirthdaysToday(): Promise<any> {
        return this.usersService.findBirthdaysToday();
    }

    @Get(':id')
    @RequirePermissions(PERMISSIONS.USERS_VIEW)
    findOne(@Param('id') id: string): Promise<any> {
        return this.usersService.findOne(id);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.USERS_CREATE)
    create(@Body() createUserDto: CreateUserDto): Promise<any> {
        return this.usersService.create(createUserDto);
    }

    @Patch(':id')
    @RequirePermissions(PERMISSIONS.USERS_UPDATE)
    update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<any> {
        return this.usersService.update(id, updateUserDto);
    }

    @Put(':id/manager')
    @RequirePermissions(PERMISSIONS.USERS_ASSIGN_MANAGER)
    assignManager(
        @Param('id') id: string,
        @Body() assignManagerDto: AssignManagerDto,
        @CurrentUser() user: any,
    ): Promise<any> {
        return this.usersService.assignManager(id, assignManagerDto, user.userId);
    }
}
