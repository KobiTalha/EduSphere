import { TransferCourseDto } from './dto/transfer-course.dto';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseQueryDto } from './dto/course-query.dto';
export declare class CoursesController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    findAll(query: CourseQueryDto, user: any): Promise<{
        data: import("./course.entity").Course[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, user: any): Promise<import("./course.entity").Course>;
    create(dto: CreateCourseDto, instructorId: string): Promise<import("./course.entity").Course>;
    update(id: string, dto: UpdateCourseDto, instructorId: string): Promise<import("./course.entity").Course>;
    publish(id: string, instructorId: string): Promise<import("./course.entity").Course>;
    archive(id: string, user: any): Promise<import("./course.entity").Course>;
    transferInstructor(id: string, dto: TransferCourseDto): Promise<import("./course.entity").Course>;
    remove(id: string, user: any): Promise<import("./course.entity").Course>;
}
