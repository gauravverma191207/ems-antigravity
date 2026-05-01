import { Body, Controller, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from './permissions.guard';
import { RequirePermissions } from './permissions.decorator';
import { PERMISSIONS } from './permissions.constants';
import { AccessControlService } from './access-control.service';

interface CreateProfileBody {
    name: string;
    description?: string;
}

interface ProfilePermissionsBody {
    permissions: string[];
}

interface UserProfilesBody {
    profileIds: string[];
}

interface UserOverridesBody {
    overrides: Array<{
        permissionKey: string;
        effect: 'allow' | 'deny';
    }>;
}

@Controller('access-control')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.ACCESS_MANAGE)
export class AccessControlController {
    constructor(private readonly accessControlService: AccessControlService) { }

    @Get('permissions')
    getPermissions() {
        return this.accessControlService.getPermissionCatalog();
    }

    @Get('profiles')
    listProfiles() {
        return this.accessControlService.listProfiles();
    }

    @Post('profiles')
    createProfile(@Body() body: CreateProfileBody) {
        return this.accessControlService.createProfile(body.name, body.description);
    }

    @Patch('profiles/:id/permissions')
    setProfilePermissions(@Param('id') id: string, @Body() body: ProfilePermissionsBody) {
        return this.accessControlService.setProfilePermissions(id, body.permissions || []);
    }

    @Get('users/:id')
    getUserAccess(@Param('id') id: string) {
        return this.accessControlService.getUserAccess(id);
    }

    @Put('users/:id/profiles')
    setUserProfiles(@Param('id') id: string, @Body() body: UserProfilesBody) {
        return this.accessControlService.setUserProfiles(id, body.profileIds || []);
    }

    @Put('users/:id/overrides')
    setUserOverrides(@Param('id') id: string, @Body() body: UserOverridesBody) {
        return this.accessControlService.setUserOverrides(id, body.overrides || []);
    }
}
