import { Course } from '../courses/course.entity';
export declare class Lesson {
    id: string;
    course_id: string;
    title: string;
    description: string;
    content_url: string;
    sequence_number: number;
    created_at: Date;
    course: Course;
}
