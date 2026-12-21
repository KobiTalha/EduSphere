import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { UpdateProfileDto } from '../users/dto/update-profile.dto';
import { UpdateUserStatusDto } from '../users/dto/update-user-status.dto';
import { Course } from '../courses/course.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { TeachingAssistantAssignment } from '../teaching-assistant/teaching-assistant-assignment.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Assignment } from '../assignments/assignment.entity';
import { Submission } from '../submissions/submission.entity';
import { AuthService } from '../auth/auth.service';
import { AssignTaDto } from './dto/assign-ta.dto';
import { TaAssignmentQueryDto } from './dto/ta-assignment-query.dto';
import { CreateInstructorDto } from './dto/create-instructor.dto';
import { InstructorAdminQueryDto } from './dto/instructor-admin-query.dto';
export declare class AdminService {
    private readonly users;
    private readonly courses;
    private readonly assignments;
    private readonly enrollments;
    private readonly courseAssignments;
    private readonly submissions;
    private readonly usersService;
    private readonly authService;
    constructor(users: Repository<User>, courses: Repository<Course>, assignments: Repository<TeachingAssistantAssignment>, enrollments: Repository<Enrollment>, courseAssignments: Repository<Assignment>, submissions: Repository<Submission>, usersService: UsersService, authService: AuthService);
    getDashboard(): Promise<{
        total_users: number;
        total_students: number;
        total_instructors: number;
        total_teaching_assistants: number;
        active_users: number;
        inactive_users: number;
        total_courses: number;
        published_courses: number;
        archived_courses: number;
        total_enrollments: number;
        total_assignments: number;
        total_submissions: number;
        total_ta_course_assignments: number;
    }>;
    assignTeachingAssistant(dto: AssignTaDto): Promise<TeachingAssistantAssignment>;
    listTeachingAssistantAssignments(query: TaAssignmentQueryDto): Promise<{
        data: TeachingAssistantAssignment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getTeachingAssistantAssignment(id: string): Promise<TeachingAssistantAssignment>;
    removeTeachingAssistantAssignment(id: string): Promise<{
        message: string;
    }>;
    createInstructor(dto: CreateInstructorDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    listInstructors(query: InstructorAdminQueryDto): Promise<{
        data: User[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getInstructor(id: string): Promise<{
        course_statistics: {
            total_courses: number;
            published_courses: number;
            archived_courses: number;
            total_assignments: number;
            total_enrollments: number;
        };
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateInstructor(id: string, dto: UpdateProfileDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateInstructorStatus(id: string, dto: UpdateUserStatusDto, actingAdminId: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    private findInstructor;
    private instructorProfile;
    private isUniqueViolation;
}
