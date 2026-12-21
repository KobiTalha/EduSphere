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
exports.InstructorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const course_entity_1 = require("../courses/course.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const assignment_entity_1 = require("../assignments/assignment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const enrollment_status_enum_1 = require("../common/enums/enrollment-status.enum");
let InstructorService = class InstructorService {
    courseRepository;
    enrollmentRepository;
    assignmentRepository;
    submissionRepository;
    constructor(courseRepository, enrollmentRepository, assignmentRepository, submissionRepository) {
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
    }
    async getDashboard(instructorId) {
        const courses = await this.courseRepository.find({
            where: { instructor_id: instructorId },
            select: {
                id: true,
                title: true,
                status: true,
            },
        });
        const courseIds = courses.map((course) => course.id);
        if (courseIds.length === 0) {
            return {
                statistics: {
                    total_courses: 0,
                    active_students: 0,
                    total_assignments: 0,
                    pending_submissions: 0,
                },
                courses: [],
            };
        }
        const [activeStudents, totalAssignments, pendingSubmissions,] = await Promise.all([
            this.enrollmentRepository.count({
                where: {
                    course_id: (0, typeorm_2.In)(courseIds),
                    status: enrollment_status_enum_1.EnrollmentStatus.ACTIVE,
                },
            }),
            this.assignmentRepository.count({
                where: {
                    course_id: (0, typeorm_2.In)(courseIds),
                },
            }),
            this.submissionRepository
                .createQueryBuilder('submission')
                .innerJoin('submission.assignment', 'assignment')
                .where('assignment.course_id IN (:...courseIds)', {
                courseIds,
            })
                .andWhere('submission.marks_obtained IS NULL')
                .getCount(),
        ]);
        return {
            statistics: {
                total_courses: courses.length,
                active_students: activeStudents,
                total_assignments: totalAssignments,
                pending_submissions: pendingSubmissions,
            },
            courses,
        };
    }
    async getMyCourses(instructorId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [courses, total] = await this.courseRepository.findAndCount({
            where: {
                instructor_id: instructorId,
            },
            relations: {
                category: true,
            },
            select: {
                id: true,
                title: true,
                description: true,
                capacity: true,
                enrolled_count: true,
                status: true,
                created_at: true,
                category: {
                    id: true,
                    name: true,
                },
            },
            order: {
                created_at: 'DESC',
            },
            skip: (page - 1) * limit,
            take: limit,
        });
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
    async getCourseStudents(courseId, instructorId, query) {
        const course = await this.courseRepository.findOne({
            where: {
                id: courseId,
                instructor_id: instructorId,
            },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found or you do not own this course');
        }
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const [enrollments, total] = await this.enrollmentRepository.findAndCount({
            where: {
                course_id: courseId,
                status: enrollment_status_enum_1.EnrollmentStatus.ACTIVE,
            },
            relations: {
                student: true,
            },
            select: {
                id: true,
                student_id: true,
                course_id: true,
                status: true,
                enrolled_at: true,
                student: {
                    id: true,
                    full_name: true,
                    email: true,
                    is_active: true,
                },
            },
            order: {
                enrolled_at: 'DESC',
            },
            skip: (page - 1) * limit,
            take: limit,
        });
        return {
            course: {
                id: course.id,
                title: course.title,
            },
            total_students: total,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
            students: enrollments.map((enrollment) => ({
                enrollment_id: enrollment.id,
                student_id: enrollment.student_id,
                full_name: enrollment.student.full_name,
                email: enrollment.student.email,
                is_active: enrollment.student.is_active,
                enrolled_at: enrollment.enrolled_at,
            })),
        };
    }
};
exports.InstructorService = InstructorService;
exports.InstructorService = InstructorService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(2, (0, typeorm_1.InjectRepository)(assignment_entity_1.Assignment)),
    __param(3, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], InstructorService);
//# sourceMappingURL=instructor.service.js.map