import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(page?: string, limit?: string): Promise<{
        data: import("./category.entity").Category[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<import("./category.entity").Category>;
    create(dto: CreateCategoryDto): Promise<import("./category.entity").Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<import("./category.entity").Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
