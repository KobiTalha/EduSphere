import { User } from '../users/user.entity';
import { Submission } from '../submissions/submission.entity';
export declare class TaReview {
    id: string;
    submission_id: string;
    teaching_assistant_id: string;
    recommended_marks: number;
    feedback: string | null;
    created_at: Date;
    submission: Submission;
    teaching_assistant: User;
}
