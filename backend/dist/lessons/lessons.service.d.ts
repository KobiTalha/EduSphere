import { Repository } from 'typeorm';
import { Lesson } from './lesson.entity';
import { Course } from '../courses/course.entity';
import { Enrollment } from '../enrollments/enrollment.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { LessonProgress } from './lesson-progress.entity';
export declare class LessonsService {
    private readonly lessonRepository;
    private readonly courseRepository;
    private readonly enrollmentRepository;
    private readonly progressRepository;
    constructor(lessonRepository: Repository<Lesson>, courseRepository: Repository<Course>, enrollmentRepository: Repository<Enrollment>, progressRepository: Repository<LessonProgress>);
    markComplete(lessonId: string, studentId: string): Promise<{
        lesson_id: string;
        completed_at: Date;
        completed_lessons: number;
        total_lessons: number;
        completed: boolean;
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
            course: Course;
        }[];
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
            course: Course;
        }[];
    }>;
    create(courseId: string, dto: CreateLessonDto, user: {
        id: string;
        role: UserRole;
    }): Promise<Lesson>;
    findAll(courseId: string, user: {
        id: string;
        role: UserRole;
    }, page?: number, limit?: number): Promise<{
        data: Lesson[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(lessonId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<Lesson>;
    update(lessonId: string, dto: UpdateLessonDto, user: {
        id: string;
        role: UserRole;
    }): Promise<Lesson>;
    remove(lessonId: string, user: {
        id: string;
        role: UserRole;
    }): Promise<{
        message: string;
    }>;
    private getCourse;
    private checkInstructorOwnership;
    private checkCourseAccess;
    private handleDatabaseError;
}
