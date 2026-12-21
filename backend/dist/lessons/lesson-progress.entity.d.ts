import { Lesson } from './lesson.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
export declare class LessonProgress {
    id: string;
    enrollment_id: string;
    lesson_id: string;
    completed_at: Date;
    enrollment: Enrollment;
    lesson: Lesson;
}
