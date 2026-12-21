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
exports.LessonsService = void 0;
const course_access_1 = require("../common/course-access");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("./lesson.entity");
const course_entity_1 = require("../courses/course.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const enrollment_status_enum_1 = require("../common/enums/enrollment-status.enum");
const lesson_progress_entity_1 = require("./lesson-progress.entity");
let LessonsService = class LessonsService {
    lessonRepository;
    courseRepository;
    enrollmentRepository;
    progressRepository;
    constructor(lessonRepository, courseRepository, enrollmentRepository, progressRepository) {
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
    }
    async markComplete(lessonId, studentId) {
        return this.lessonRepository.manager.transaction(async (manager) => {
            const lesson = await manager.findOne(lesson_entity_1.Lesson, { where: { id: lessonId } });
            if (!lesson)
                throw new common_1.NotFoundException('Lesson not found');
            const course = await manager.findOne(course_entity_1.Course, {
                where: { id: lesson.course_id },
            });
            if (!course || course.status !== course_status_enum_1.CourseStatus.PUBLISHED)
                throw new common_1.BadRequestException('Course is not published');
            const enrollment = await manager.findOne(enrollment_entity_1.Enrollment, {
                where: { course_id: lesson.course_id, student_id: studentId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!enrollment ||
                ![enrollment_status_enum_1.EnrollmentStatus.ACTIVE, enrollment_status_enum_1.EnrollmentStatus.COMPLETED].includes(enrollment.status)) {
                throw new common_1.ForbiddenException('An active or completed course enrollment is required');
            }
            let progress = await manager.findOne(lesson_progress_entity_1.LessonProgress, {
                where: { enrollment_id: enrollment.id, lesson_id: lessonId },
            });
            if (!progress)
                progress = await manager.save(lesson_progress_entity_1.LessonProgress, manager.create(lesson_progress_entity_1.LessonProgress, {
                    enrollment_id: enrollment.id,
                    lesson_id: lessonId,
                }));
            const lessonCount = await manager.count(lesson_entity_1.Lesson, {
                where: { course_id: lesson.course_id },
            });
            const completedCount = await manager.count(lesson_progress_entity_1.LessonProgress, {
                where: { enrollment_id: enrollment.id },
            });
            if (lessonCount > 0 &&
                lessonCount === completedCount &&
                enrollment.status !== enrollment_status_enum_1.EnrollmentStatus.COMPLETED) {
                enrollment.status = enrollment_status_enum_1.EnrollmentStatus.COMPLETED;
                enrollment.completed_at = new Date();
                await manager.save(enrollment_entity_1.Enrollment, enrollment);
            }
            return {
                lesson_id: lessonId,
                completed_at: progress.completed_at,
                completed_lessons: completedCount,
                total_lessons: lessonCount,
                completed: lessonCount > 0 && lessonCount === completedCount,
            };
        });
    }
    async getStudentProgress(courseId, studentId, user) {
        const course = await this.getCourse(courseId);
        this.checkInstructorOwnership(course, user);
        return this.getProgress(courseId, studentId);
    }
    async getProgress(courseId, studentId) {
        const enrollment = await this.enrollmentRepository.findOne({
            where: { course_id: courseId, student_id: studentId },
        });
        if (!enrollment ||
            (enrollment.status !== enrollment_status_enum_1.EnrollmentStatus.ACTIVE &&
                enrollment.status !== enrollment_status_enum_1.EnrollmentStatus.COMPLETED))
            throw new common_1.NotFoundException('Enrollment not found');
        const lessons = await this.lessonRepository.find({
            where: { course_id: courseId },
            order: { sequence_number: 'ASC' },
            select: { id: true, title: true, sequence_number: true },
        });
        const progress = await this.progressRepository.find({
            where: { enrollment_id: enrollment.id },
        });
        const completed = new Map(progress.map((item) => [item.lesson_id, item.completed_at]));
        const data = lessons.map((lesson) => ({
            ...lesson,
            completed_at: completed.get(lesson.id) ?? null,
        }));
        const completedCount = progress.length;
        return {
            course_id: courseId,
            completed_lessons: completedCount,
            total_lessons: lessons.length,
            percentage: lessons.length
                ? Math.round((completedCount / lessons.length) * 100)
                : 0,
            lessons: data,
        };
    }
    async create(courseId, dto, user) {
        const course = await this.getCourse(courseId);
        this.checkInstructorOwnership(course, user);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Cannot add lessons to an archived course');
        }
        const existingLesson = await this.lessonRepository.findOne({
            where: {
                course_id: courseId,
                sequence_number: dto.sequence_number,
            },
        });
        if (existingLesson) {
            throw new common_1.ConflictException('This lesson sequence number is already in use');
        }
        const lesson = this.lessonRepository.create({
            ...dto,
            course_id: courseId,
        });
        try {
            return await this.lessonRepository.save(lesson);
        }
        catch (error) {
            this.handleDatabaseError(error);
        }
    }
    async findAll(courseId, user, page = 1, limit = 10) {
        await this.checkCourseAccess(courseId, user);
        const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
        const safeLimit = Number.isFinite(limit) && limit > 0
            ? Math.min(100, Math.floor(limit))
            : 10;
        const [lessons, total] = await this.lessonRepository.findAndCount({
            where: { course_id: courseId },
            order: {
                sequence_number: 'ASC',
            },
            skip: (safePage - 1) * safeLimit,
            take: safeLimit,
            select: {
                id: true,
                course_id: true,
                title: true,
                description: true,
                content_url: true,
                sequence_number: true,
                created_at: true,
            },
        });
        return {
            data: lessons,
            pagination: {
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    }
    async findOne(lessonId, user) {
        const lesson = await this.lessonRepository.findOne({
            where: { id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        await this.checkCourseAccess(lesson.course_id, user);
        return lesson;
    }
    async update(lessonId, dto, user) {
        const lesson = await this.lessonRepository.findOne({
            where: { id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const course = await this.getCourse(lesson.course_id);
        this.checkInstructorOwnership(course, user);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Cannot update lessons in an archived course');
        }
        if (dto.sequence_number !== undefined) {
            const duplicate = await this.lessonRepository.findOne({
                where: {
                    course_id: lesson.course_id,
                    sequence_number: dto.sequence_number,
                },
            });
            if (duplicate && duplicate.id !== lesson.id) {
                throw new common_1.ConflictException('This lesson sequence number is already in use');
            }
        }
        Object.assign(lesson, dto);
        try {
            return await this.lessonRepository.save(lesson);
        }
        catch (error) {
            this.handleDatabaseError(error);
        }
    }
    async remove(lessonId, user) {
        const lesson = await this.lessonRepository.findOne({
            where: { id: lessonId },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        const course = await this.getCourse(lesson.course_id);
        this.checkInstructorOwnership(course, user);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Cannot delete lessons from an archived course');
        }
        await this.lessonRepository.remove(lesson);
        return {
            message: 'Lesson deleted successfully',
        };
    }
    async getCourse(courseId) {
        const course = await this.courseRepository.findOne({
            where: { id: courseId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        return course;
    }
    checkInstructorOwnership(course, user) {
        if (user.role === user_role_enum_1.UserRole.INSTRUCTOR && course.instructor_id !== user.id) {
            throw new common_1.ForbiddenException('You cannot manage another instructor’s course');
        }
        if (user.role !== user_role_enum_1.UserRole.INSTRUCTOR && user.role !== user_role_enum_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('You do not have permission to manage lessons');
        }
    }
    async checkCourseAccess(courseId, user) {
        const course = await this.getCourse(courseId);
        if (user.role === user_role_enum_1.UserRole.TA) {
            await (0, course_access_1.assertTaAssigned)(this.courseRepository.manager, courseId, user.id);
            return course;
        }
        if (user.role === user_role_enum_1.UserRole.ADMIN) {
            return course;
        }
        if (user.role === user_role_enum_1.UserRole.INSTRUCTOR) {
            if (course.instructor_id !== user.id) {
                throw new common_1.NotFoundException('Course not found');
            }
            return course;
        }
        if (user.role === user_role_enum_1.UserRole.STUDENT &&
            course.status === course_status_enum_1.CourseStatus.PUBLISHED) {
            const enrollment = await this.enrollmentRepository.findOne({
                where: {
                    course_id: courseId,
                    student_id: user.id,
                },
            });
            if (enrollment &&
                (enrollment.status === enrollment_status_enum_1.EnrollmentStatus.ACTIVE ||
                    enrollment.status === enrollment_status_enum_1.EnrollmentStatus.COMPLETED)) {
                return course;
            }
        }
        throw new common_1.NotFoundException('Course not found');
    }
    handleDatabaseError(error) {
        if (error instanceof typeorm_2.QueryFailedError &&
            error.driverError?.code === '23505') {
            throw new common_1.ConflictException('A lesson with this sequence number already exists in this course');
        }
        throw error;
    }
};
exports.LessonsService = LessonsService;
exports.LessonsService = LessonsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(2, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(3, (0, typeorm_1.InjectRepository)(lesson_progress_entity_1.LessonProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], LessonsService);
//# sourceMappingURL=lessons.service.js.map