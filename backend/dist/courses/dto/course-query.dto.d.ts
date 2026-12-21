import { CourseStatus } from '../../common/enums/course-status.enum';
export declare class CourseQueryDto {
    page: number;
    limit: number;
    search?: string;
    category_id?: string;
    status?: CourseStatus;
}
