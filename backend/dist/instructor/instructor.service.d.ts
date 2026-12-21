import { Repository } from 'typeorm';
import { Course } from '../courses/course.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Assignment } from '../assignments/assignment.entity';
import { Submission } from '../submissions/submission.entity';
import { InstructorListQueryDto } from './dto/instructor-list-query.dto';
export declare class InstructorService {
    private readonly courseRepository;
    private readonly enrollmentRepository;
    private readonly assignmentRepository;
    private readonly submissionRepository;
    constructor(courseRepository: Repository<Course>, enrollmentRepository: Repository<Enrollment>, assignmentRepository: Repository<Assignment>, submissionRepository: Repository<Submission>);
    getDashboard(instructorId: string): Promise<{
        statistics: {
            total_courses: number;
            active_students: number;
            total_assignments: number;
            pending_submissions: number;
        };
        courses: Course[];
    }>;
    getMyCourses(instructorId: string, query: InstructorListQueryDto): Promise<{
        data: Course[];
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
