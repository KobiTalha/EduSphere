import { Course } from '../courses/course.entity';
export declare class Category {
    id: string;
    name: string;
    description: string;
    created_at: Date;
    courses: Course[];
}
