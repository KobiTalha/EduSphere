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
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("./notification.entity");
const notification_status_enum_1 = require("../common/enums/notification-status.enum");
const mail_service_1 = require("../mail/mail.service");
const fs_1 = require("fs");
const path_1 = require("path");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    notificationRepository;
    mailService;
    logger = new common_1.Logger(NotificationsService_1.name);
    constructor(notificationRepository, mailService) {
        this.notificationRepository = notificationRepository;
        this.mailService = mailService;
    }
    async sendNotification(userId, recipientEmail, type, subject, html) {
        let notification;
        try {
            notification = this.notificationRepository.create({
                user_id: userId,
                type,
                subject,
                recipient_email: recipientEmail,
                status: notification_status_enum_1.NotificationStatus.PENDING,
            });
            notification =
                await this.notificationRepository.save(notification);
        }
        catch (error) {
            this.logger.error('Could not save notification record', error instanceof Error ? error.stack : undefined);
            return {
                status: 'NOT_RECORDED',
            };
        }
        try {
            await this.mailService.sendMail(recipientEmail, subject, html);
            notification.status = notification_status_enum_1.NotificationStatus.SENT;
            notification.sent_at = new Date();
            await this.notificationRepository.save(notification);
            return {
                notification_id: notification.id,
                status: notification_status_enum_1.NotificationStatus.SENT,
            };
        }
        catch (error) {
            this.logger.error(`Email delivery failed for notification ${notification.id}`, error instanceof Error ? error.stack : undefined);
            try {
                notification.status = notification_status_enum_1.NotificationStatus.FAILED;
                await this.notificationRepository.save(notification);
            }
            catch (saveError) {
                this.logger.error('Could not update failed notification status', saveError instanceof Error ? saveError.stack : undefined);
            }
            return {
                notification_id: notification.id,
                status: notification_status_enum_1.NotificationStatus.FAILED,
            };
        }
    }
    async sendWelcomeEmail(userId, email, fullName) {
        return this.sendNotification(userId, email, 'WELCOME', 'Welcome to EduSphere!', this.renderTemplate('welcome.html', { fullName }));
    }
    async sendEnrollmentEmail(userId, email, courseTitle) {
        return this.sendNotification(userId, email, 'ENROLLMENT_CONFIRMATION', 'Course Enrollment Confirmation', this.renderTemplate('enrollment-confirmation.html', { courseTitle }));
    }
    async sendGradeEmail(userId, email, assignmentTitle, marks, maxMarks, feedback) {
        return this.sendNotification(userId, email, 'GRADE_PUBLISHED', 'Your Assignment Has Been Graded', this.renderTemplate('grade-notification.html', {
            assignmentTitle,
            marks: String(marks),
            maxMarks: String(maxMarks),
            feedback: feedback || 'No feedback provided',
        }));
    }
    async getMyNotifications(userId, page = 1, limit = 10) {
        const safePage = Math.max(1, page);
        const safeLimit = Math.min(100, Math.max(1, limit));
        const [notifications, total] = await this.notificationRepository.findAndCount({
            where: {
                user_id: userId,
            },
            select: {
                id: true,
                type: true,
                subject: true,
                recipient_email: true,
                status: true,
                sent_at: true,
                created_at: true,
            },
            order: {
                created_at: 'DESC',
            },
            skip: (safePage - 1) * safeLimit,
            take: safeLimit,
        });
        return {
            data: notifications,
            pagination: {
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    }
    escapeHtml(value) {
        return value.replace(/[&<>"']/g, (character) => {
            const entities = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            };
            return entities[character];
        });
    }
    renderTemplate(fileName, values) {
        const template = (0, fs_1.readFileSync)((0, path_1.join)(__dirname, '../mail/templates', fileName), 'utf8');
        return template.replace(/{{\s*(\w+)\s*}}/g, (_match, key) => this.escapeHtml(values[key] ?? ''));
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        mail_service_1.MailService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map