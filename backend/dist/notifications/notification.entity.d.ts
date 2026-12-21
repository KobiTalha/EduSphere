import { NotificationStatus } from '../common/enums/notification-status.enum';
import { User } from '../users/user.entity';
export declare class Notification {
    id: string;
    user_id: string;
    type: string;
    subject: string;
    recipient_email: string;
    status: NotificationStatus;
    sent_at: Date;
    created_at: Date;
    user: User;
}
