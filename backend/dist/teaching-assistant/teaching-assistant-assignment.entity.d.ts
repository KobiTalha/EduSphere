import { User } from '../users/user.entity';
import { Course } from '../courses/course.entity';
export declare class TeachingAssistantAssignment {
    id: string;
    teaching_assistant_id: string;
    course_id: string;
    teaching_assistant: User;
    course: Course;
}
