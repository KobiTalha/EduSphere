import { UserRole } from '../common/enums/user-role.enum';
import { AdminService } from './admin.service';
import { AssignTaDto } from './dto/assign-ta.dto';
import { TaAssignmentQueryDto } from './dto/ta-assignment-query.dto';
import { CreateInstructorDto } from './dto/create-instructor.dto';
import { InstructorAdminQueryDto } from './dto/instructor-admin-query.dto';
import { UpdateProfileDto } from '../users/dto/update-profile.dto';
import { UpdateUserStatusDto } from '../users/dto/update-user-status.dto';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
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
    assignTeachingAssistant(dto: AssignTaDto): Promise<import("../teaching-assistant/teaching-assistant-assignment.entity").TeachingAssistantAssignment>;
    listTeachingAssistantAssignments(query: TaAssignmentQueryDto): Promise<{
        data: import("../teaching-assistant/teaching-assistant-assignment.entity").TeachingAssistantAssignment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getTeachingAssistantAssignment(id: string): Promise<import("../teaching-assistant/teaching-assistant-assignment.entity").TeachingAssistantAssignment>;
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
        data: import("../users/user.entity").User[];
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
    updateInstructorStatus(id: string, dto: UpdateUserStatusDto, adminId: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
}
