import type { Request } from 'express';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { GradeSubmissionDto } from './dto/grade-submission.dto';
export declare class SubmissionsController {
    private readonly submissionsService;
    constructor(submissionsService: SubmissionsService);
    create(assignmentId: string, dto: CreateSubmissionDto, studentId: string, request: Request): Promise<{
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
            assignment: import("../assignments/assignment.entity").Assignment;
            student: import("../users/user.entity").User;
            graded_by: import("../users/user.entity").User;
        };
    }>;
    resubmit(id: string, dto: UpdateSubmissionDto, studentId: string, request: Request): Promise<{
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
            assignment: import("../assignments/assignment.entity").Assignment;
            student: import("../users/user.entity").User;
            graded_by: import("../users/user.entity").User;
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
        assignment: import("../assignments/assignment.entity").Assignment;
        student: import("../users/user.entity").User;
        graded_by: import("../users/user.entity").User;
    }[]>;
    getAssignmentSubmissions(assignmentId: string, user: any): Promise<import("./submission.entity").Submission[]>;
    grade(id: string, dto: GradeSubmissionDto, user: any, request: Request): Promise<{
        message: string;
        submission: import("./submission.entity").Submission;
    }>;
}
