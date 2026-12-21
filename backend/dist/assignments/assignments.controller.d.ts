import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
export declare class AssignmentsController {
    private readonly assignmentsService;
    constructor(assignmentsService: AssignmentsService);
    create(courseId: string, dto: CreateAssignmentDto, user: any): Promise<import("./assignment.entity").Assignment>;
    findAll(courseId: string, user: any, page?: string, limit?: string): Promise<{
        data: import("./assignment.entity").Assignment[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string, user: any): Promise<import("./assignment.entity").Assignment>;
    update(id: string, dto: UpdateAssignmentDto, user: any): Promise<import("./assignment.entity").Assignment>;
    remove(id: string, user: any): Promise<{
        message: string;
    }>;
}
