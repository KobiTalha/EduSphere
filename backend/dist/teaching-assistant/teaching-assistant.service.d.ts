import { UserRole } from '../common/enums/user-role.enum';
import { DataSource, Repository } from 'typeorm';
import { TeachingAssistantAssignment } from './teaching-assistant-assignment.entity';
import { TaReview } from './ta-review.entity';
import { Assignment } from '../assignments/assignment.entity';
import { Submission } from '../submissions/submission.entity';
import { AuditLog } from '../audit-logs/audit-log.entity';
import { RecommendSubmissionDto } from '../submissions/dto/recommend-submission.dto';
export declare class TeachingAssistantService {
    private readonly taAssignments;
    private readonly assignments;
    private readonly submissions;
    private readonly auditLogs;
    private readonly taReviews;
    private readonly dataSource;
    constructor(taAssignments: Repository<TeachingAssistantAssignment>, assignments: Repository<Assignment>, submissions: Repository<Submission>, auditLogs: Repository<AuditLog>, taReviews: Repository<TaReview>, dataSource: DataSource);
    listAssignedCourses(userId: string): Promise<TeachingAssistantAssignment[]>;
    listSubmissions(assignmentId: string, userId: string): Promise<Submission[]>;
    recommend(submissionId: string, dto: RecommendSubmissionDto, userId: string, ipAddress?: string): Promise<{
        message: string;
        submission_id: string;
        review_id: string;
        recommended_marks: number | null;
        recommendation_feedback: string | null;
        recommended_at: Date | null;
    }>;
    getReviewHistory(submissionId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<{
        id: string;
        submission_id: string;
        teaching_assistant_id: string;
        teaching_assistant_name: string;
        recommended_marks: number;
        feedback: string | null;
        created_at: Date;
    }[]>;
    private assertAssigned;
}
