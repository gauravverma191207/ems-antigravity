"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const serve_static_1 = require("@nestjs/serve-static");
const path_1 = require("path");
const auth_module_1 = require("./auth/auth.module");
const database_module_1 = require("./database/database.module");
const users_module_1 = require("./users/users.module");
const projects_module_1 = require("./projects/projects.module");
const events_module_1 = require("./events/events.module");
const tasks_module_1 = require("./tasks/tasks.module");
const chat_module_1 = require("./chat/chat.module");
const notifications_module_1 = require("./notifications/notifications.module");
const meetings_module_1 = require("./meetings/meetings.module");
const leaves_module_1 = require("./leaves/leaves.module");
const upload_module_1 = require("./upload/upload.module");
const attendance_module_1 = require("./attendance/attendance.module");
const access_control_module_1 = require("./access-control/access-control.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(process.cwd(), 'uploads'),
                serveRoot: '/uploads',
            }),
            database_module_1.DatabaseModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            projects_module_1.ProjectsModule,
            events_module_1.EventsModule,
            tasks_module_1.TasksModule,
            chat_module_1.ChatModule,
            notifications_module_1.NotificationsModule,
            meetings_module_1.MeetingsModule,
            leaves_module_1.LeavesModule,
            upload_module_1.UploadModule,
            attendance_module_1.AttendanceModule,
            access_control_module_1.AccessControlModule,
        ],
        controllers: [],
        providers: [],
    })
], AppModule);
