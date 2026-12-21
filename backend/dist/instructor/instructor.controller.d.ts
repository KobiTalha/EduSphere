import { InstructorService } from './instructor.service';
import { InstructorListQueryDto } from './dto/instructor-list-query.dto';
export declare class InstructorController {
    private readonly instructorService;
    constructor(instructorService: InstructorService);
    getDashboard(instructorId: string): Promise<{
        statistics: {
            total_courses: number;
            active_students: number;
            total_assignments: number;
            pending_submissions: number;
        };
        courses: import("../courses/course.entity").Course[];
    }>;
    getMyCourses(instructorId: string, query: InstructorListQueryDto): Promise<{
        data: import("../courses/course.entity").Course[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getCourseStudents(courseId: string, instructorId: string, query: InstructorListQueryDto): Promise<{
        course: {
            id: string;
            title: string;
        };
        total_students: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
        students: {
            enrollment_id: string;
            student_id: string;
            full_name: string;
            email: string;
            is_active: boolean;
            enrolled_at: Date;
        }[];
    }>;
}
