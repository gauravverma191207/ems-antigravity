import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, PinTaskDto, CreateCommentDto } from './dto/tasks.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('tasks')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.TASKS_VIEW)
export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    @Get()
    findAll(@Query() query: any): Promise<any> {
        return this.tasksService.findAll(query);
    }

    @Get(':id')
    findOne(@Param('id') id: string): Promise<any> {
        return this.tasksService.findOne(id);
    }

    @Post()
    @RequirePermissions(PERMISSIONS.TASKS_CREATE)
    create(@Body() createTaskDto: CreateTaskDto, @CurrentUser() user: any): Promise<any> {
        return this.tasksService.create(createTaskDto, user);
    }

    @Patch(':id')
    @RequirePermissions(PERMISSIONS.TASKS_UPDATE)
    update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto, @CurrentUser() user: any): Promise<any> {
        return this.tasksService.update(id, updateTaskDto, user);
    }

    @Post(':id/pin')
    @RequirePermissions(PERMISSIONS.TASKS_PIN)
    pin(@Param('id') id: string, @Body() pinTaskDto: PinTaskDto, @CurrentUser() user: any): Promise<any> {
        return this.tasksService.pin(id, pinTaskDto, user);
    }

    @Delete(':id')
    @RequirePermissions(PERMISSIONS.TASKS_DELETE)
    remove(@Param('id') id: string, @CurrentUser() user: any): Promise<any> {
        return this.tasksService.remove(id, user);
    }

    @Get(':id/activity')
    getActivity(@Param('id') id: string): Promise<any> {
        return this.tasksService.getActivity(id);
    }

    @Post(':id/comments')
    @RequirePermissions(PERMISSIONS.TASKS_COMMENT)
    addComment(@Param('id') id: string, @Body() createCommentDto: CreateCommentDto, @CurrentUser() user: any): Promise<any> {
        return this.tasksService.addComment(id, createCommentDto, user);
    }
}
