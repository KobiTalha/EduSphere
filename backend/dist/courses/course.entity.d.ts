import { CourseStatus } from '../common/enums/course-status.enum';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Lesson } from '../lessons/lesson.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { Assignment } from '../assignments/assignment.entity';
export declare class Course {
    id: string;
    title: string;
    description: string;
    instructor_id: string;
    category_id: string;
    capacity: number;
    enrolled_count: number;
    status: CourseStatus;
    created_at: Date;
    updated_at: Date;
    instructor: User;
    category: Category;
    lessons: Lesson[];
    enrollments: Enrollment[];
    assignments: Assignment[];
}
