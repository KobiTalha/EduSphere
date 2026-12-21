import { Repository } from 'typeorm';
import { Assignment } from './assignment.entity';
import { Course } from '../courses/course.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Submission } from '../submissions/submission.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
export declare class AssignmentsService {
    private readonly assignmentRepository;
    private readonly courseRepository;
    private readonly enrollmentRepository;
    private readonly submissionRepository;
    constructor(assignmentRepository: Repository<Assignment>, courseRepository: Repository<Course>, enrollmentRepository: Repository<Enrollment>, submissionRepository: Repository<Submission>);
    create(courseId: string, dto: CreateAssignmentDto, user: {
        id: string;
        role: UserRole;
    }): Promise<Assignment>;
    findAll(courseId: string, user: {
        id: string;
        role: UserRole;
    }, page?: number, limit?: number): Promise<{
        data: Assignment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(assignmentId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<Assignment>;
    update(assignmentId: string, dto: UpdateAssignmentDto, user: {
        id: string;
        role: UserRole;
    }): Promise<Assignment>;
    remove(assignmentId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<{
        message: string;
    }>;
    private getCourse;
    private checkInstructorOwnership;
    private checkCourseAccess;
}
