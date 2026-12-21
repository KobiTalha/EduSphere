import { Repository } from 'typeorm';
import { Course } from './course.entity';
import { Category } from '../categories/category.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseQueryDto } from './dto/course-query.dto';
export declare class CoursesService {
    private readonly courseRepository;
    private readonly categoryRepository;
    constructor(courseRepository: Repository<Course>, categoryRepository: Repository<Category>);
    create(dto: CreateCourseDto, instructorId: string): Promise<Course>;
    findAll(query: CourseQueryDto, user: {
        id: string;
        role: UserRole;
    }): Promise<{
        data: Course[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, user: {
        id: string;
        role: UserRole;
    }): Promise<Course>;
    update(id: string, dto: UpdateCourseDto, userId: string): Promise<Course>;
    publish(id: string, userId: string): Promise<Course>;
    archive(id: string, user: {
        id: string;
        role: UserRole;
    }): Promise<Course>;
    transferInstructor(id: string, instructorId: string): Promise<Course>;
    private findOwnedCourse;
}
