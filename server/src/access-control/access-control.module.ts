import { Global, Module } from '@nestjs/common';
import { AccessControlController } from './access-control.controller';
import { AccessControlService } from './access-control.service';
import { PermissionsGuard } from './permissions.guard';

@Global()
@Module({
    controllers: [AccessControlController],
    providers: [AccessControlService, PermissionsGuard],
    exports: [AccessControlService, PermissionsGuard],
})
export class AccessControlModule { }
