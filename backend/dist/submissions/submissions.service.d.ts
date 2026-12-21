import { DataSource } from 'typeorm';
import { Assignment } from '../assignments/assignment.entity';
import { Submission } from './submission.entity';
import { User } from '../users/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { GradeSubmissionDto } from './dto/grade-submission.dto';
import { NotificationsService } from '../notifications/notifications.service';
export declare class SubmissionsService {
    private readonly dataSource;
    private readonly notificationsService;
    constructor(dataSource: DataSource, notificationsService: NotificationsService);
    create(assignmentId: string, dto: CreateSubmissionDto, studentId: string, ipAddress?: string): Promise<{
        message: string;
        submission: {
            id: string;
            assignment_id: string;
            student_id: string;
            submission_url: string;
            submitted_at: Date;
            marks_obtained: number;
            feedback: string;
            graded_at: Date;
            graded_by_id: string;
            assignment: Assignment;
            student: User;
            graded_by: User;
        };
    }>;
    resubmit(id: string, dto: UpdateSubmissionDto, studentId: string, ipAddress?: string): Promise<{
        message: string;
        submission: {
            id: string;
            assignment_id: string;
            student_id: string;
            submission_url: string;
            submitted_at: Date;
            marks_obtained: number;
            feedback: string;
            graded_at: Date;
            graded_by_id: string;
            assignment: Assignment;
            student: User;
            graded_by: User;
        };
    }>;
    getMySubmissions(studentId: string): Promise<{
        id: string;
        assignment_id: string;
        student_id: string;
        submission_url: string;
        submitted_at: Date;
        marks_obtained: number;
        feedback: string;
        graded_at: Date;
        graded_by_id: string;
        assignment: Assignment;
        student: User;
        graded_by: User;
    }[]>;
    getAssignmentSubmissions(assignmentId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<Submission[]>;
    grade(id: string, dto: GradeSubmissionDto, user: {
        id: string;
        role: UserRole;
    }, ipAddress?: string): Promise<{
        message: string;
        submission: Submission;
    }>;
    private lockAssignment;
    private assertCanSubmit;
    private assertInstructor;
    private studentView;
    private audit;
}
