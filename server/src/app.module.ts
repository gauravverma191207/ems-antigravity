import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { EventsModule } from './events/events.module';
import { TasksModule } from './tasks/tasks.module';
import { ChatModule } from './chat/chat.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MeetingsModule } from './meetings/meetings.module';
import { LeavesModule } from './leaves/leaves.module';
import { UploadModule } from './upload/upload.module';
import { AttendanceModule } from './attendance/attendance.module';
import { AccessControlModule } from './access-control/access-control.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        ServeStaticModule.forRoot({
            rootPath: join(process.cwd(), 'uploads'),
            serveRoot: '/uploads',
        }),
        DatabaseModule,
        AuthModule,
        UsersModule,
        ProjectsModule,
        EventsModule,
        TasksModule,
        ChatModule,
        NotificationsModule,
        MeetingsModule,
        LeavesModule,
        UploadModule,
        AttendanceModule,
        AccessControlModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
