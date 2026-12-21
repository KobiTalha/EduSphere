import { UserRole } from '../common/enums/user-role.enum';
import { Course } from '../courses/course.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Submission } from '../submissions/submission.entity';
import { AuditLog } from '../audit-logs/audit-log.entity';
import { Notification } from '../notifications/notification.entity';
export declare class User {
    id: string;
    full_name: string;
    email: string;
    password_hash: string;
    role: UserRole;
    is_active: boolean;
    token_version: number;
    created_at: Date;
    updated_at: Date;
    courses: Course[];
    enrollments: Enrollment[];
    submissions: Submission[];
    graded_submissions: Submission[];
    audit_logs: AuditLog[];
    notifications: Notification[];
}
