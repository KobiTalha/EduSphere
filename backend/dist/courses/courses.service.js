"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesService = void 0;
const user_entity_1 = require("../users/user.entity");
const course_access_1 = require("../common/course-access");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const course_entity_1 = require("./course.entity");
const category_entity_1 = require("../categories/category.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const course_status_enum_1 = require("../common/enums/course-status.enum");
let CoursesService = class CoursesService {
    courseRepository;
    categoryRepository;
    constructor(courseRepository, categoryRepository) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
    }
    async create(dto, instructorId) {
        const category = await this.categoryRepository.findOne({
            where: { id: dto.category_id },
        });
        if (!category) {
            throw new common_1.NotFoundException('Category not found');
        }
        return this.courseRepository.manager.transaction(async (manager) => {
            const instructor = await manager.findOne(user_entity_1.User, {
                where: { id: instructorId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!instructor?.is_active || instructor.role !== user_role_enum_1.UserRole.INSTRUCTOR) {
                throw new common_1.ForbiddenException('An active instructor must own the course');
            }
            const course = manager.create(course_entity_1.Course, {
                title: dto.title,
                description: dto.description,
                category_id: dto.category_id,
                instructor_id: instructorId,
                capacity: dto.capacity,
                enrolled_count: 0,
                status: course_status_enum_1.CourseStatus.DRAFT,
            });
            return manager.save(course_entity_1.Course, course);
        });
    }
    async findAll(query, user) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const qb = this.courseRepository
            .createQueryBuilder('course')
            .leftJoinAndSelect('course.category', 'category')
            .leftJoinAndSelect('course.instructor', 'instructor')
            .select([
            'course.id',
            'course.title',
            'course.description',
            'course.category_id',
            'course.instructor_id',
            'course.capacity',
            'course.enrolled_count',
            'course.status',
            'course.created_at',
            'course.updated_at',
            'category.id',
            'category.name',
            'instructor.id',
            'instructor.full_name',
        ]);
        if (user.role === user_role_enum_1.UserRole.STUDENT) {
            qb.andWhere('course.status = :status', {
                status: course_status_enum_1.CourseStatus.PUBLISHED,
            });
        }
        else if (user.role === user_role_enum_1.UserRole.TA) {
            qb.andWhere('EXISTS (SELECT 1 FROM teaching_assistant_assignments ta WHERE ta.course_id = course.id AND ta.teaching_assistant_id = :taId)', { taId: user.id });
        }
        else if (user.role === user_role_enum_1.UserRole.INSTRUCTOR) {
            qb.andWhere('course.instructor_id = :instructorId', {
                instructorId: user.id,
            });
        }
        if (query.status) {
            qb.andWhere('course.status = :filterStatus', {
                filterStatus: query.status,
            });
        }
        if (query.category_id) {
            qb.andWhere('course.category_id = :categoryId', {
                categoryId: query.category_id,
            });
        }
        if (query.search?.trim()) {
            qb.andWhere('(LOWER(course.title) LIKE LOWER(:search) OR LOWER(course.description) LIKE LOWER(:search))', { search: `%${query.search.trim()}%` });
        }
        qb.orderBy('course.created_at', 'DESC');
        const [courses, total] = await qb
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return {
            data: courses,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id, user) {
        const course = await this.courseRepository.findOne({
            where: { id },
            relations: {
                category: true,
                instructor: true,
            },
            select: {
                id: true,
                title: true,
                description: true,
                category_id: true,
                instructor_id: true,
                capacity: true,
                enrolled_count: true,
                status: true,
                created_at: true,
                updated_at: true,
                category: {
                    id: true,
                    name: true,
                },
                instructor: {
                    id: true,
                    full_name: true,
                },
            },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (user.role === user_role_enum_1.UserRole.STUDENT &&
            course.status !== course_status_enum_1.CourseStatus.PUBLISHED) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (user.role === user_role_enum_1.UserRole.INSTRUCTOR && course.instructor_id !== user.id) {
            throw new common_1.ForbiddenException('You cannot access another instructor’s course');
        }
        if (user.role === user_role_enum_1.UserRole.TA) {
            await (0, course_access_1.assertTaAssigned)(this.courseRepository.manager, course.id, user.id);
        }
        return course;
    }
    async update(id, dto, userId) {
        const course = await this.findOwnedCourse(id, userId);
        if (dto.capacity !== undefined && dto.capacity < course.enrolled_count) {
            throw new common_1.BadRequestException('Capacity cannot be lower than the current enrollment count');
        }
        if (dto.category_id) {
            const category = await this.categoryRepository.findOne({
                where: { id: dto.category_id },
            });
            if (!category) {
                throw new common_1.NotFoundException('Category not found');
            }
        }
        Object.assign(course, dto);
        return this.courseRepository.save(course);
    }
    async publish(id, userId) {
        const course = await this.findOwnedCourse(id, userId);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Archived courses cannot be published');
        }
        course.status = course_status_enum_1.CourseStatus.PUBLISHED;
        return this.courseRepository.save(course);
    }
    async archive(id, user) {
        const course = await this.courseRepository.findOne({
            where: { id },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (user.role !== user_role_enum_1.UserRole.ADMIN && course.instructor_id !== user.id) {
            throw new common_1.ForbiddenException('You cannot archive another instructor’s course');
        }
        course.status = course_status_enum_1.CourseStatus.ARCHIVED;
        return this.courseRepository.save(course);
    }
    async transferInstructor(id, instructorId) {
        return this.courseRepository.manager.transaction(async (manager) => {
            const instructor = await manager.findOne(user_entity_1.User, {
                where: { id: instructorId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!instructor)
                throw new common_1.NotFoundException('Instructor not found');
            if (!instructor.is_active || instructor.role !== user_role_enum_1.UserRole.INSTRUCTOR) {
                throw new common_1.BadRequestException('Choose an active instructor');
            }
            const course = await manager.findOne(course_entity_1.Course, {
                where: { id },
                lock: { mode: 'pessimistic_write' },
            });
            if (!course)
                throw new common_1.NotFoundException('Course not found');
            course.instructor_id = instructorId;
            return manager.save(course_entity_1.Course, course);
        });
    }
    async findOwnedCourse(id, instructorId) {
        const course = await this.courseRepository.findOne({
            where: {
                id,
                instructor_id: instructorId,
            },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found or you do not own this course');
        }
        return course;
    }
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(1, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], CoursesService);
//# sourceMappingURL=courses.service.js.map