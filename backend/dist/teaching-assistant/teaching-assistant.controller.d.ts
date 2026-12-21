import { UserRole } from '../common/enums/user-role.enum';
import type { Request } from 'express';
import { RecommendSubmissionDto } from '../submissions/dto/recommend-submission.dto';
import { TeachingAssistantService } from './teaching-assistant.service';
export declare class TeachingAssistantController {
    private readonly teachingAssistantService;
    constructor(teachingAssistantService: TeachingAssistantService);
    listAssignedCourses(userId: string): Promise<import("./teaching-assistant-assignment.entity").TeachingAssistantAssignment[]>;
    listSubmissions(assignmentId: string, userId: string): Promise<import("../submissions/submission.entity").Submission[]>;
    recommend(submissionId: string, dto: RecommendSubmissionDto, userId: string, request: Request): Promise<{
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
}
