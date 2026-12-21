import { User } from '../users/user.entity';
import { Assignment } from '../assignments/assignment.entity';
export declare class Submission {
    id: string;
    assignment_id: string;
    student_id: string;
    submission_url: string;
    submitted_at: Date;
    marks_obtained: number;
    feedback: string;
    graded_at: Date;
    graded_by_id: string;
    recommended_marks: number | null;
    recommendation_feedback: string | null;
    recommended_by_id: string | null;
    recommended_at: Date | null;
    assignment: Assignment;
    student: User;
    graded_by: User;
}
