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
exports.EnrollmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const course_entity_1 = require("../courses/course.entity");
const enrollment_entity_1 = require("./enrollment.entity");
const audit_log_entity_1 = require("../audit-logs/audit-log.entity");
const user_entity_1 = require("../users/user.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const enrollment_status_enum_1 = require("../common/enums/enrollment-status.enum");
const notifications_service_1 = require("../notifications/notifications.service");
let EnrollmentsService = class EnrollmentsService {
    userRepository;
    dataSource;
    notificationsService;
    constructor(userRepository, dataSource, notificationsService) {
        this.userRepository = userRepository;
        this.dataSource = dataSource;
        this.notificationsService = notificationsService;
    }
    async enroll(courseId, studentId, ipAddress) {
        const result = await this.dataSource.transaction(async (manager) => {
            const courseRepository = manager.getRepository(course_entity_1.Course);
            const enrollmentRepository = manager.getRepository(enrollment_entity_1.Enrollment);
            const auditRepository = manager.getRepository(audit_log_entity_1.AuditLog);
            const course = await courseRepository
                .createQueryBuilder('course')
                .setLock('pessimistic_write')
                .where('course.id = :courseId', { courseId })
                .getOne();
            if (!course) {
                throw new common_1.NotFoundException('Course not found');
            }
            if (course.status !== course_status_enum_1.CourseStatus.PUBLISHED) {
                throw new common_1.BadRequestException('You can only enroll in published courses');
            }
            if (course.enrolled_count >= course.capacity) {
                throw new common_1.ConflictException('Course has reached its enrollment capacity');
            }
            const existing = await enrollmentRepository.findOne({
                where: {
                    student_id: studentId,
                    course_id: courseId,
                },
            });
            const previousEnrollment = existing ? { ...existing } : null;
            if (existing &&
                existing.status !== enrollment_status_enum_1.EnrollmentStatus.CANCELLED) {
                throw new common_1.ConflictException('You are already enrolled in this course');
            }
            let enrollment;
            if (existing) {
                existing.status = enrollment_status_enum_1.EnrollmentStatus.ACTIVE;
                existing.enrolled_at = new Date();
                existing.completed_at = null;
                enrollment = await enrollmentRepository.save(existing);
            }
            else {
                enrollment = enrollmentRepository.create({
                    student_id: studentId,
                    course_id: courseId,
                    status: enrollment_status_enum_1.EnrollmentStatus.ACTIVE,
                });
                enrollment = await enrollmentRepository.save(enrollment);
            }
            course.enrolled_count += 1;
            await courseRepository.save(course);
            const audit = auditRepository.create({
                user_id: studentId,
                action: 'COURSE_ENROLLED',
                entity_type: 'ENROLLMENT',
                entity_id: enrollment.id,
                old_value: previousEnrollment,
                new_value: enrollment,
                ip_address: ipAddress ?? null,
                details: {
                    course_id: courseId,
                    course_title: course.title,
                    enrollment_status: enrollment_status_enum_1.EnrollmentStatus.ACTIVE,
                },
            });
            await auditRepository.save(audit);
            return {
                message: 'Successfully enrolled in course',
                enrollment: {
                    id: enrollment.id,
                    course_id: enrollment.course_id,
                    student_id: enrollment.student_id,
                    status: enrollment.status,
                    enrolled_at: enrollment.enrolled_at,
                },
                course: {
                    id: course.id,
                    title: course.title,
                    enrolled_count: course.enrolled_count,
                    capacity: course.capacity,
                },
            };
        });
        const student = await this.userRepository.findOne({
            where: { id: studentId },
        });
        if (student) {
            await this.notificationsService.sendEnrollmentEmail(student.id, student.email, result.course.title);
        }
        return result;
    }
    async cancel(courseId, studentId, ipAddress) {
        return this.dataSource.transaction(async (manager) => {
            const courseRepository = manager.getRepository(course_entity_1.Course);
            const enrollmentRepository = manager.getRepository(enrollment_entity_1.Enrollment);
            const auditRepository = manager.getRepository(audit_log_entity_1.AuditLog);
            const course = await courseRepository
                .createQueryBuilder('course')
                .setLock('pessimistic_write')
                .where('course.id = :courseId', { courseId })
                .getOne();
            if (!course) {
                throw new common_1.NotFoundException('Course not found');
            }
            const enrollment = await enrollmentRepository
                .createQueryBuilder('enrollment')
                .setLock('pessimistic_write')
                .where('enrollment.course_id = :courseId', { courseId })
                .andWhere('enrollment.student_id = :studentId', { studentId })
                .getOne();
            if (!enrollment) {
                throw new common_1.NotFoundException('Enrollment not found');
            }
            if (enrollment.status !== enrollment_status_enum_1.EnrollmentStatus.ACTIVE) {
                throw new common_1.BadRequestException('Only active enrollments can be cancelled');
            }
            const previousEnrollment = { ...enrollment };
            enrollment.status = enrollment_status_enum_1.EnrollmentStatus.CANCELLED;
            await enrollmentRepository.save(enrollment);
            course.enrolled_count = Math.max(0, course.enrolled_count - 1);
            await courseRepository.save(course);
            const audit = auditRepository.create({
                user_id: studentId,
                action: 'COURSE_ENROLLMENT_CANCELLED',
                entity_type: 'ENROLLMENT',
                entity_id: enrollment.id,
                old_value: previousEnrollment,
                new_value: enrollment,
                ip_address: ipAddress ?? null,
                details: {
                    course_id: courseId,
                    course_title: course.title,
                },
            });
            await auditRepository.save(audit);
            return {
                message: 'Enrollment cancelled successfully',
                enrollment_id: enrollment.id,
                course_id: courseId,
                status: enrollment_status_enum_1.EnrollmentStatus.CANCELLED,
                enrolled_count: course.enrolled_count,
            };
        });
    }
    async getMyEnrollments(studentId, query) {
        const repository = this.dataSource.getRepository(enrollment_entity_1.Enrollment);
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [enrollments, total] = await repository.findAndCount({
            where: { student_id: studentId },
            relations: { course: true },
            select: {
                id: true,
                student_id: true,
                course_id: true,
                status: true,
                enrolled_at: true,
                completed_at: true,
                course: {
                    id: true,
                    title: true,
                    description: true,
                    status: true,
                },
            },
            order: {
                enrolled_at: 'DESC',
            },
            skip: (page - 1) * limit,
            take: limit,
        });
        return {
            data: enrollments,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async getCourseEnrollments(courseId, user, query) {
        const courseRepository = this.dataSource.getRepository(course_entity_1.Course);
        const enrollmentRepository = this.dataSource.getRepository(enrollment_entity_1.Enrollment);
        const course = await courseRepository.findOne({
            where: { id: courseId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (user.role === user_role_enum_1.UserRole.INSTRUCTOR &&
            course.instructor_id !== user.id) {
            throw new common_1.ForbiddenException('You cannot view enrollments for another instructor’s course');
        }
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [enrollments, total] = await enrollmentRepository.findAndCount({
            where: { course_id: courseId },
            relations: { student: true },
            select: {
                id: true,
                student_id: true,
                course_id: true,
                status: true,
                enrolled_at: true,
                completed_at: true,
                student: {
                    id: true,
                    full_name: true,
                    email: true,
                },
            },
            order: {
                enrolled_at: 'DESC',
            },
            skip: (page - 1) * limit,
            take: limit,
        });
        return {
            data: enrollments,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
};
exports.EnrollmentsService = EnrollmentsService;
exports.EnrollmentsService = EnrollmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.DataSource,
        notifications_service_1.NotificationsService])
], EnrollmentsService);
//# sourceMappingURL=enrollments.service.js.map