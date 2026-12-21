import type { Request } from 'express';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentQueryDto } from './dto/enrollment-query.dto';
export declare class EnrollmentsController {
    private readonly enrollmentsService;
    constructor(enrollmentsService: EnrollmentsService);
    enroll(courseId: string, studentId: string, request: Request): Promise<{
        message: string;
        enrollment: {
            id: string;
            course_id: string;
            student_id: string;
            status: import("../common/enums/enrollment-status.enum").EnrollmentStatus;
            enrolled_at: Date;
        };
        course: {
            id: string;
            title: string;
            enrolled_count: number;
            capacity: number;
        };
    }>;
    cancel(courseId: string, studentId: string, request: Request): Promise<{
        message: string;
        enrollment_id: string;
        course_id: string;
        status: import("../common/enums/enrollment-status.enum").EnrollmentStatus;
        enrolled_count: number;
    }>;
    getMyEnrollments(studentId: string, query: EnrollmentQueryDto): Promise<{
        data: import("./enrollment.entity").Enrollment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getCourseEnrollments(courseId: string, user: any, query: EnrollmentQueryDto): Promise<{
        data: import("./enrollment.entity").Enrollment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
