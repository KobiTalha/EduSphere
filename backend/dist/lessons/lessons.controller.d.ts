import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { UserRole } from '../common/enums/user-role.enum';
export declare class LessonsController {
    private readonly lessonsService;
    constructor(lessonsService: LessonsService);
    create(courseId: string, dto: CreateLessonDto, user: any): Promise<import("./lesson.entity").Lesson>;
    findAll(courseId: string, user: any, page?: string, limit?: string): Promise<{
        data: import("./lesson.entity").Lesson[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    markComplete(id: string, studentId: string): Promise<{
        lesson_id: string;
        completed_at: Date;
        completed_lessons: number;
        total_lessons: number;
        completed: boolean;
    }>;
    getProgress(courseId: string, studentId: string): Promise<{
        course_id: string;
        completed_lessons: number;
        total_lessons: number;
        percentage: number;
        lessons: {
            completed_at: Date | null;
            id: string;
            course_id: string;
            title: string;
            description: string;
            content_url: string;
            sequence_number: number;
            created_at: Date;
            course: import("../courses/course.entity").Course;
        }[];
    }>;
    getStudentProgress(courseId: string, studentId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<{
        course_id: string;
        completed_lessons: number;
        total_lessons: number;
        percentage: number;
        lessons: {
            completed_at: Date | null;
            id: string;
            course_id: string;
            title: string;
            description: string;
            content_url: string;
            sequence_number: number;
            created_at: Date;
            course: import("../courses/course.entity").Course;
        }[];
    }>;
    findOne(id: string, user: any): Promise<import("./lesson.entity").Lesson>;
    update(id: string, dto: UpdateLessonDto, user: any): Promise<import("./lesson.entity").Lesson>;
    remove(id: string, user: any): Promise<{
        message: string;
    }>;
}
