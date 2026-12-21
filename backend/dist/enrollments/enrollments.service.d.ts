import { DataSource, Repository } from 'typeorm';
import { Enrollment } from './enrollment.entity';
import { User } from '../users/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { EnrollmentStatus } from '../common/enums/enrollment-status.enum';
import { EnrollmentQueryDto } from './dto/enrollment-query.dto';
import { NotificationsService } from '../notifications/notifications.service';
export declare class EnrollmentsService {
    private readonly userRepository;
    private readonly dataSource;
    private readonly notificationsService;
    constructor(userRepository: Repository<User>, dataSource: DataSource, notificationsService: NotificationsService);
    enroll(courseId: string, studentId: string, ipAddress?: string): Promise<{
        message: string;
        enrollment: {
            id: string;
            course_id: string;
            student_id: string;
            status: EnrollmentStatus;
            enrolled_at: Date;
        };
        course: {
            id: string;
            title: string;
            enrolled_count: number;
            capacity: number;
        };
    }>;
    cancel(courseId: string, studentId: string, ipAddress?: string): Promise<{
        message: string;
        enrollment_id: string;
        course_id: string;
        status: EnrollmentStatus;
        enrolled_count: number;
    }>;
    getMyEnrollments(studentId: string, query: EnrollmentQueryDto): Promise<{
        data: Enrollment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getCourseEnrollments(courseId: string, user: {
        id: string;
        role: UserRole;
    }, query: EnrollmentQueryDto): Promise<{
        data: Enrollment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
