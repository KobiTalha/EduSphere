import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { Course } from '../courses/course.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoriesService {
    private readonly categoryRepository;
    private readonly courseRepository;
    constructor(categoryRepository: Repository<Category>, courseRepository: Repository<Course>);
    create(dto: CreateCategoryDto): Promise<Category>;
    findAll(page?: number, limit?: number): Promise<{
        data: Category[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<Category>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
