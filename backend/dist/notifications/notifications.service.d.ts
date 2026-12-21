import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { NotificationStatus } from '../common/enums/notification-status.enum';
import { MailService } from '../mail/mail.service';
export declare class NotificationsService {
    private readonly notificationRepository;
    private readonly mailService;
    private readonly logger;
    constructor(notificationRepository: Repository<Notification>, mailService: MailService);
    sendNotification(userId: string, recipientEmail: string, type: string, subject: string, html: string): Promise<{
        status: string;
        notification_id?: undefined;
    } | {
        notification_id: string;
        status: NotificationStatus;
    }>;
    sendWelcomeEmail(userId: string, email: string, fullName: string): Promise<{
        status: string;
        notification_id?: undefined;
    } | {
        notification_id: string;
        status: NotificationStatus;
    }>;
    sendEnrollmentEmail(userId: string, email: string, courseTitle: string): Promise<{
        status: string;
        notification_id?: undefined;
    } | {
        notification_id: string;
        status: NotificationStatus;
    }>;
    sendGradeEmail(userId: string, email: string, assignmentTitle: string, marks: number, maxMarks: number, feedback?: string): Promise<{
        status: string;
        notification_id?: undefined;
    } | {
        notification_id: string;
        status: NotificationStatus;
    }>;
    getMyNotifications(userId: string, page?: number, limit?: number): Promise<{
        data: Notification[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    private escapeHtml;
    private renderTemplate;
}
