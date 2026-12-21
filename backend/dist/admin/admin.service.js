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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const users_service_1 = require("../users/users.service");
const course_entity_1 = require("../courses/course.entity");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const teaching_assistant_assignment_entity_1 = require("../teaching-assistant/teaching-assistant-assignment.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const assignment_entity_1 = require("../assignments/assignment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const auth_service_1 = require("../auth/auth.service");
let AdminService = class AdminService {
    users;
    courses;
    assignments;
    enrollments;
    courseAssignments;
    submissions;
    usersService;
    authService;
    constructor(users, courses, assignments, enrollments, courseAssignments, submissions, usersService, authService) {
        this.users = users;
        this.courses = courses;
        this.assignments = assignments;
        this.enrollments = enrollments;
        this.courseAssignments = courseAssignments;
        this.submissions = submissions;
        this.usersService = usersService;
        this.authService = authService;
    }
    async getDashboard() {
        const [totalUsers, totalStudents, totalInstructors, totalTeachingAssistants, activeUsers, inactiveUsers, totalCourses, publishedCourses, archivedCourses, totalEnrollments, totalAssignments, totalSubmissions, totalTaCourseAssignments,] = await Promise.all([
            this.users.count(),
            this.users.countBy({ role: user_role_enum_1.UserRole.STUDENT }),
            this.users.countBy({ role: user_role_enum_1.UserRole.INSTRUCTOR }),
            this.users.countBy({ role: user_role_enum_1.UserRole.TA }),
            this.users.countBy({ is_active: true }),
            this.users.countBy({ is_active: false }),
            this.courses.count(),
            this.courses.countBy({ status: course_status_enum_1.CourseStatus.PUBLISHED }),
            this.courses.countBy({ status: course_status_enum_1.CourseStatus.ARCHIVED }),
            this.enrollments.count(),
            this.courseAssignments.count(),
            this.submissions.count(),
            this.assignments.count(),
        ]);
        return {
            total_users: totalUsers,
            total_students: totalStudents,
            total_instructors: totalInstructors,
            total_teaching_assistants: totalTeachingAssistants,
            active_users: activeUsers,
            inactive_users: inactiveUsers,
            total_courses: totalCourses,
            published_courses: publishedCourses,
            archived_courses: archivedCourses,
            total_enrollments: totalEnrollments,
            total_assignments: totalAssignments,
            total_submissions: totalSubmissions,
            total_ta_course_assignments: totalTaCourseAssignments,
        };
    }
    async assignTeachingAssistant(dto) {
        const [user, course] = await Promise.all([
            this.users.findOne({ where: { id: dto.teaching_assistant_id } }),
            this.courses.findOne({ where: { id: dto.course_id } }),
        ]);
        if (!user)
            throw new common_1.NotFoundException('Teaching assistant not found');
        if (user.role !== user_role_enum_1.UserRole.TA || !user.is_active)
            throw new common_1.BadRequestException('An active TA user is required');
        if (!course)
            throw new common_1.NotFoundException('Course not found');
        if (await this.assignments.findOne({
            where: { teaching_assistant_id: user.id, course_id: course.id },
        })) {
            throw new common_1.ConflictException('TA is already assigned to this course');
        }
        try {
            return await this.assignments.save(this.assignments.create({
                teaching_assistant_id: user.id,
                course_id: course.id,
            }));
        }
        catch (error) {
            if (this.isUniqueViolation(error, 'UQ_ta_course'))
                throw new common_1.ConflictException('TA is already assigned to this course');
            throw error;
        }
    }
    async listTeachingAssistantAssignments(query) {
        const qb = this.assignments
            .createQueryBuilder('taAssignment')
            .leftJoinAndSelect('taAssignment.teaching_assistant', 'ta')
            .leftJoinAndSelect('taAssignment.course', 'course')
            .select([
            'taAssignment.id',
            'taAssignment.teaching_assistant_id',
            'taAssignment.course_id',
            'ta.id',
            'ta.full_name',
            'ta.email',
            'ta.role',
            'ta.is_active',
            'course.id',
            'course.title',
            'course.status',
        ]);
        if (query.teaching_assistant_id)
            qb.andWhere('taAssignment.teaching_assistant_id = :taId', {
                taId: query.teaching_assistant_id,
            });
        if (query.course_id)
            qb.andWhere('taAssignment.course_id = :courseId', {
                courseId: query.course_id,
            });
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [data, total] = await qb
            .orderBy('taAssignment.id', 'ASC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return {
            data,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async getTeachingAssistantAssignment(id) {
        const assignment = await this.assignments.findOne({
            where: { id },
            relations: { teaching_assistant: true, course: true },
            select: {
                id: true,
                teaching_assistant_id: true,
                course_id: true,
                teaching_assistant: {
                    id: true,
                    full_name: true,
                    email: true,
                    role: true,
                    is_active: true,
                },
                course: { id: true, title: true, status: true },
            },
        });
        if (!assignment)
            throw new common_1.NotFoundException('TA assignment not found');
        return assignment;
    }
    async removeTeachingAssistantAssignment(id) {
        const assignment = await this.assignments.findOne({ where: { id } });
        if (!assignment)
            throw new common_1.NotFoundException('TA assignment not found');
        await this.assignments.remove(assignment);
        return { message: 'TA assignment removed' };
    }
    async createInstructor(dto) {
        const password_hash = await this.authService.hashPassword(dto.password);
        try {
            const user = await this.usersService.create({
                full_name: dto.full_name,
                email: dto.email,
                password_hash,
                role: user_role_enum_1.UserRole.INSTRUCTOR,
            });
            return this.instructorProfile(user);
        }
        catch (error) {
            if (error instanceof common_1.ConflictException || this.isUniqueViolation(error))
                throw new common_1.ConflictException('Email already registered');
            throw error;
        }
    }
    async listInstructors(query) {
        const qb = this.users
            .createQueryBuilder('user')
            .where('user.role = :role', { role: user_role_enum_1.UserRole.INSTRUCTOR })
            .select([
            'user.id',
            'user.full_name',
            'user.email',
            'user.is_active',
            'user.created_at',
            'user.updated_at',
        ]);
        if (query.search?.trim())
            qb.andWhere('(LOWER(user.full_name) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search))', { search: `%${query.search.trim()}%` });
        if (query.is_active !== undefined)
            qb.andWhere('user.is_active = :isActive', { isActive: query.is_active });
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [data, total] = await qb
            .orderBy('user.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return {
            data,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        };
    }
    async getInstructor(id) {
        const user = await this.findInstructor(id);
        const [totalCourses, publishedCourses, archivedCourses, totalAssignments, totalEnrollments,] = await Promise.all([
            this.courses.countBy({ instructor_id: id }),
            this.courses.countBy({
                instructor_id: id,
                status: course_status_enum_1.CourseStatus.PUBLISHED,
            }),
            this.courses.countBy({
                instructor_id: id,
                status: course_status_enum_1.CourseStatus.ARCHIVED,
            }),
            this.courseAssignments
                .createQueryBuilder('assignment')
                .innerJoin('assignment.course', 'course')
                .where('course.instructor_id = :id', { id })
                .getCount(),
            this.enrollments
                .createQueryBuilder('enrollment')
                .innerJoin('enrollment.course', 'course')
                .where('course.instructor_id = :id', { id })
                .getCount(),
        ]);
        return {
            ...this.instructorProfile(user),
            course_statistics: {
                total_courses: totalCourses,
                published_courses: publishedCourses,
                archived_courses: archivedCourses,
                total_assignments: totalAssignments,
                total_enrollments: totalEnrollments,
            },
        };
    }
    async updateInstructor(id, dto) {
        const user = await this.findInstructor(id);
        try {
            const updated = await this.usersService.updateProfile(id, dto);
            return updated;
        }
        catch (error) {
            if (error instanceof common_1.ConflictException || this.isUniqueViolation(error))
                throw new common_1.ConflictException('Email already registered');
            throw error;
        }
    }
    async updateInstructorStatus(id, dto, actingAdminId) {
        await this.findInstructor(id);
        await this.usersService.updateStatus(id, dto, actingAdminId);
        return this.instructorProfile(await this.findInstructor(id));
    }
    async findInstructor(id) {
        const user = await this.users.findOne({
            where: { id, role: user_role_enum_1.UserRole.INSTRUCTOR },
        });
        if (!user)
            throw new common_1.NotFoundException('Instructor not found');
        return user;
    }
    instructorProfile(user) {
        return {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            created_at: user.created_at,
            updated_at: user.updated_at,
        };
    }
    isUniqueViolation(error, constraint) {
        if (!(error instanceof typeorm_2.QueryFailedError))
            return false;
        const driverError = error.driverError;
        return (driverError?.code === '23505' &&
            (!constraint || driverError.constraint === constraint));
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(2, (0, typeorm_1.InjectRepository)(teaching_assistant_assignment_entity_1.TeachingAssistantAssignment)),
    __param(3, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(4, (0, typeorm_1.InjectRepository)(assignment_entity_1.Assignment)),
    __param(5, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService,
        auth_service_1.AuthService])
], AdminService);
//# sourceMappingURL=admin.service.js.map