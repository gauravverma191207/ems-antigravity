import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/projects.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PermissionsGuard } from '../access-control/permissions.guard';
import { RequirePermissions } from '../access-control/permissions.decorator';
import { PERMISSIONS } from '../access-control/permissions.constants';

@Controller('projects')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.PROJECTS_VIEW)
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) { }

    @Get()
    findAll(): Promise<any> {
        return this.projectsService.findAll();
    }

    @Post()
    @RequirePermissions(PERMISSIONS.PROJECTS_CREATE)
    create(@Body() createProjectDto: CreateProjectDto, @CurrentUser() user: any): Promise<any> {
        return this.projectsService.create(createProjectDto, user.userId);
    }

    @Patch(':id')
    @RequirePermissions(PERMISSIONS.PROJECTS_UPDATE)
    update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto): Promise<any> {
        return this.projectsService.update(id, updateProjectDto);
    }
}
