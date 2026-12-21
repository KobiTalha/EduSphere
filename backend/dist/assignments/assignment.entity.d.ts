import { Course } from '../courses/course.entity';
import { Submission } from '../submissions/submission.entity';
export declare class Assignment {
    id: string;
    course_id: string;
    title: string;
    instructions: string;
    deadline: Date;
    max_marks: number;
    created_at: Date;
    course: Course;
    submissions: Submission[];
}
