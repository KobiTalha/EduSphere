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
exports.AssignmentsService = void 0;
const course_access_1 = require("../common/course-access");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const assignment_entity_1 = require("./assignment.entity");
const course_entity_1 = require("../courses/course.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const enrollment_status_enum_1 = require("../common/enums/enrollment-status.enum");
let AssignmentsService = class AssignmentsService {
    assignmentRepository;
    courseRepository;
    enrollmentRepository;
    submissionRepository;
    constructor(assignmentRepository, courseRepository, enrollmentRepository, submissionRepository) {
        this.assignmentRepository = assignmentRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.submissionRepository = submissionRepository;
    }
    async create(courseId, dto, user) {
        const course = await this.getCourse(courseId);
        this.checkInstructorOwnership(course, user);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Cannot create assignments in an archived course');
        }
        const deadline = new Date(dto.deadline);
        if (deadline.getTime() <= Date.now()) {
            throw new common_1.BadRequestException('Assignment deadline must be in the future');
        }
        const assignment = this.assignmentRepository.create({
            course_id: courseId,
            title: dto.title,
            instructions: dto.instructions,
            deadline,
            max_marks: dto.max_marks,
        });
        return this.assignmentRepository.save(assignment);
    }
    async findAll(courseId, user, page = 1, limit = 10) {
        await this.checkCourseAccess(courseId, user);
        const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
        const safeLimit = Number.isFinite(limit) && limit > 0
            ? Math.min(100, Math.floor(limit))
            : 10;
        const [assignments, total] = await this.assignmentRepository.findAndCount({
            where: {
                course_id: courseId,
            },
            select: {
                id: true,
                course_id: true,
                title: true,
                instructions: true,
                deadline: true,
                max_marks: true,
                created_at: true,
            },
            order: {
                deadline: 'ASC',
            },
            skip: (safePage - 1) * safeLimit,
            take: safeLimit,
        });
        return {
            data: assignments,
            pagination: {
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    }
    async findOne(assignmentId, user) {
        const assignment = await this.assignmentRepository.findOne({
            where: {
                id: assignmentId,
            },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment not found');
        }
        await this.checkCourseAccess(assignment.course_id, user);
        return assignment;
    }
    async update(assignmentId, dto, user) {
        return this.assignmentRepository.manager.transaction(async (manager) => {
            const assignment = await manager.findOne(assignment_entity_1.Assignment, {
                where: { id: assignmentId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!assignment) {
                throw new common_1.NotFoundException('Assignment not found');
            }
            const course = await this.getCourse(assignment.course_id);
            this.checkInstructorOwnership(course, user);
            if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
                throw new common_1.BadRequestException('Cannot update assignments in an archived course');
            }
            if (dto.deadline !== undefined) {
                const deadline = new Date(dto.deadline);
                if (deadline.getTime() <= Date.now()) {
                    throw new common_1.BadRequestException('Assignment deadline must be in the future');
                }
                assignment.deadline = deadline;
            }
            if (dto.title !== undefined) {
                assignment.title = dto.title;
            }
            if (dto.instructions !== undefined) {
                assignment.instructions = dto.instructions;
            }
            if (dto.max_marks !== undefined &&
                Number(dto.max_marks) !== Number(assignment.max_marks)) {
                const submitted = await manager.count(submission_entity_1.Submission, {
                    where: { assignment_id: assignmentId },
                });
                if (submitted > 0)
                    throw new common_1.BadRequestException('Maximum marks cannot change after students have submitted');
                assignment.max_marks = dto.max_marks;
            }
            return manager.save(assignment_entity_1.Assignment, assignment);
        });
    }
    async remove(assignmentId, user) {
        const assignment = await this.assignmentRepository.findOne({
            where: {
                id: assignmentId,
            },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment not found');
        }
        const course = await this.getCourse(assignment.course_id);
        this.checkInstructorOwnership(course, user);
        if (course.status === course_status_enum_1.CourseStatus.ARCHIVED) {
            throw new common_1.BadRequestException('Cannot delete assignments from an archived course');
        }
        const submissionCount = await this.submissionRepository.count({
            where: {
                assignment_id: assignmentId,
            },
        });
        if (submissionCount > 0) {
            throw new common_1.BadRequestException('Cannot delete an assignment that already has submissions');
        }
        await this.assignmentRepository.remove(assignment);
        return {
            message: 'Assignment deleted successfully',
        };
    }
    async getCourse(courseId) {
        const course = await this.courseRepository.findOne({
            where: {
                id: courseId,
            },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        return course;
    }
    checkInstructorOwnership(course, user) {
        if (user.role === user_role_enum_1.UserRole.INSTRUCTOR && course.instructor_id !== user.id) {
            throw new common_1.ForbiddenException('You cannot manage assignments in another instructor’s course');
        }
        if (user.role !== user_role_enum_1.UserRole.INSTRUCTOR && user.role !== user_role_enum_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('You do not have permission to manage assignments');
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
};
exports.AssignmentsService = AssignmentsService;
exports.AssignmentsService = AssignmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(assignment_entity_1.Assignment)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(2, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(3, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AssignmentsService);
//# sourceMappingURL=assignments.service.js.map