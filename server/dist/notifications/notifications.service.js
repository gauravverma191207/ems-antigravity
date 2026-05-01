"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const notifications_1 = require("../db/schema/notifications");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
let NotificationsService = class NotificationsService {
    constructor(db) {
        this.db = db;
    }
    async createNotification(userId, type, title, message, metadata) {
        const [notification] = await this.db.insert(notifications_1.notifications).values({
            userId,
            type,
            title,
            message,
            metadata: metadata || {},
            isRead: false
        }).returning();
        return notification;
    }
    async getNotifications(userId, limit = 50, unreadOnly = false) {
        let query = this.db.select()
            .from(notifications_1.notifications)
            .where((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId))
            .orderBy((0, drizzle_orm_1.desc)(notifications_1.notifications.createdAt))
            .limit(limit);
        if (unreadOnly) {
            query = this.db.select()
                .from(notifications_1.notifications)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)))
                .orderBy((0, drizzle_orm_1.desc)(notifications_1.notifications.createdAt))
                .limit(limit);
        }
        return await query;
    }
    async getUnreadCount(userId) {
        const unreadNotifications = await this.db.select()
            .from(notifications_1.notifications)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)));
        return unreadNotifications.length;
    }
    async markAsRead(notificationId, userId) {
        const [updated] = await this.db.update(notifications_1.notifications)
            .set({ isRead: true })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.id, notificationId), (0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId)))
            .returning();
        return updated;
    }
    async markAllAsRead(userId) {
        await this.db.update(notifications_1.notifications)
            .set({ isRead: true })
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)));
        return true;
    }
    async deleteNotification(notificationId, userId) {
        await this.db.delete(notifications_1.notifications)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.id, notificationId), (0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId)));
        return true;
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], NotificationsService);
