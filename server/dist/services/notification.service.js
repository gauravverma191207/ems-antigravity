"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const db_1 = require("../db");
const notifications_1 = require("../db/schema/notifications");
const drizzle_orm_1 = require("drizzle-orm");
class NotificationService {
    /**
     * Create a new notification
     */
    static async createNotification(userId, type, title, message, metadata) {
        try {
            const [notification] = await db_1.db.insert(notifications_1.notifications).values({
                userId,
                type,
                title,
                message,
                metadata: metadata || {},
                isRead: false
            }).returning();
            return notification;
        }
        catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }
    /**
     * Get notifications for a user
     */
    static async getNotifications(userId, limit = 50, unreadOnly = false) {
        try {
            let query = db_1.db.select()
                .from(notifications_1.notifications)
                .where((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId))
                .orderBy((0, drizzle_orm_1.desc)(notifications_1.notifications.createdAt))
                .limit(limit);
            if (unreadOnly) {
                query = db_1.db.select()
                    .from(notifications_1.notifications)
                    .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)))
                    .orderBy((0, drizzle_orm_1.desc)(notifications_1.notifications.createdAt))
                    .limit(limit);
            }
            return await query;
        }
        catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    }
    /**
     * Get unread notification count
     */
    static async getUnreadCount(userId) {
        try {
            const unreadNotifications = await db_1.db.select()
                .from(notifications_1.notifications)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)));
            return unreadNotifications.length;
        }
        catch (error) {
            console.error('Error getting unread count:', error);
            throw error;
        }
    }
    /**
     * Mark notification as read
     */
    static async markAsRead(notificationId, userId) {
        try {
            const [updated] = await db_1.db.update(notifications_1.notifications)
                .set({ isRead: true })
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.id, notificationId), (0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId)))
                .returning();
            return updated;
        }
        catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }
    /**
     * Mark all notifications as read for a user
     */
    static async markAllAsRead(userId) {
        try {
            await db_1.db.update(notifications_1.notifications)
                .set({ isRead: true })
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId), (0, drizzle_orm_1.eq)(notifications_1.notifications.isRead, false)));
            return true;
        }
        catch (error) {
            console.error('Error marking all as read:', error);
            throw error;
        }
    }
    /**
     * Delete a notification
     */
    static async deleteNotification(notificationId, userId) {
        try {
            await db_1.db.delete(notifications_1.notifications)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(notifications_1.notifications.id, notificationId), (0, drizzle_orm_1.eq)(notifications_1.notifications.userId, userId)));
            return true;
        }
        catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    }
}
exports.NotificationService = NotificationService;
