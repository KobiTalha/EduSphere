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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmissionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const assignment_entity_1 = require("../assignments/assignment.entity");
const course_entity_1 = require("../courses/course.entity");
const submission_entity_1 = require("./submission.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const user_entity_1 = require("../users/user.entity");
const audit_log_entity_1 = require("../audit-logs/audit-log.entity");
const ta_review_entity_1 = require("../teaching-assistant/ta-review.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const enrollment_status_enum_1 = require("../common/enums/enrollment-status.enum");
const notifications_service_1 = require("../notifications/notifications.service");
let SubmissionsService = class SubmissionsService {
    dataSource;
    notificationsService;
    constructor(dataSource, notificationsService) {
        this.dataSource = dataSource;
        this.notificationsService = notificationsService;
    }
    async create(assignmentId, dto, studentId, ipAddress) {
        return this.dataSource.transaction(async (manager) => {
            const assignment = await this.lockAssignment(manager, assignmentId);
            await this.assertCanSubmit(manager, assignment, studentId);
            const repository = manager.getRepository(submission_entity_1.Submission);
            if (await repository.findOne({
                where: { assignment_id: assignmentId, student_id: studentId },
            })) {
                throw new common_1.ConflictException('You have already submitted; use the resubmission endpoint');
            }
            const saved = await repository.save(repository.create({
                assignment_id: assignmentId,
                student_id: studentId,
                submission_url: dto.submission_url,
            }));
            await this.audit(manager, 'CREATE', studentId, null, saved, ipAddress);
            return {
                message: 'Assignment submitted successfully',
                submission: this.studentView(saved),
            };
        });
    }
    async resubmit(id, dto, studentId, ipAddress) {
        return this.dataSource.transaction(async (manager) => {
            const repository = manager.getRepository(submission_entity_1.Submission);
            const original = await repository.findOne({
                where: { id, student_id: studentId },
            });
            if (!original)
                throw new common_1.NotFoundException('Submission not found');
            const assignment = await this.lockAssignment(manager, original.assignment_id);
            await this.assertCanSubmit(manager, assignment, studentId);
            const submission = await repository.findOne({
                where: { id, student_id: studentId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!submission)
                throw new common_1.NotFoundException('Submission not found');
            const reviewed = await manager.count(ta_review_entity_1.TaReview, {
                where: { submission_id: id },
            });
            if (submission.graded_at ||
                submission.marks_obtained != null ||
                submission.recommended_marks != null ||
                reviewed > 0) {
                throw new common_1.ConflictException('Reviewed or graded submissions cannot be replaced');
            }
            const before = { ...submission };
            submission.submission_url = dto.submission_url;
            submission.submitted_at = new Date();
            const saved = await repository.save(submission);
            await this.audit(manager, 'UPDATE', studentId, before, saved, ipAddress);
            return {
                message: 'Submission replaced successfully',
                submission: this.studentView(saved),
            };
        });
    }
    async getMySubmissions(studentId) {
        const rows = await this.dataSource.getRepository(submission_entity_1.Submission).find({
            where: { student_id: studentId },
            relations: { assignment: true },
            select: {
                id: true,
                assignment_id: true,
                student_id: true,
                submission_url: true,
                submitted_at: true,
                marks_obtained: true,
                feedback: true,
                graded_at: true,
                assignment: { id: true, title: true, max_marks: true, deadline: true },
            },
            order: { submitted_at: 'DESC' },
        });
        return rows.map((row) => this.studentView(row));
    }
    async getAssignmentSubmissions(assignmentId, user) {
        const assignment = await this.dataSource
            .getRepository(assignment_entity_1.Assignment)
            .findOne({ where: { id: assignmentId }, relations: { course: true } });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        this.assertInstructor(assignment, user, true);
        return this.dataSource.getRepository(submission_entity_1.Submission).find({
            where: { assignment_id: assignmentId },
            relations: { student: true },
            select: {
                id: true,
                assignment_id: true,
                student_id: true,
                submission_url: true,
                submitted_at: true,
                marks_obtained: true,
                feedback: true,
                graded_at: true,
                graded_by_id: true,
                recommended_marks: true,
                recommendation_feedback: true,
                recommended_by_id: true,
                recommended_at: true,
                student: { id: true, full_name: true, email: true },
            },
            order: { submitted_at: 'ASC' },
        });
    }
    async grade(id, dto, user, ipAddress) {
        const result = await this.dataSource.transaction(async (manager) => {
            const repository = manager.getRepository(submission_entity_1.Submission);
            const original = await repository.findOne({ where: { id } });
            if (!original)
                throw new common_1.NotFoundException('Submission not found');
            const assignment = await this.lockAssignment(manager, original.assignment_id);
            this.assertInstructor(assignment, user);
            if (assignment.course.status === course_status_enum_1.CourseStatus.ARCHIVED)
                throw new common_1.BadRequestException('Archived courses cannot be graded');
            if (!Number.isFinite(dto.marks_obtained) ||
                dto.marks_obtained < 0 ||
                dto.marks_obtained > Number(assignment.max_marks)) {
                throw new common_1.BadRequestException('Marks must be between zero and the assignment maximum');
            }
            const submission = await repository.findOne({
                where: { id },
                lock: { mode: 'pessimistic_write' },
            });
            if (!submission)
                throw new common_1.NotFoundException('Submission not found');
            const before = { ...submission };
            submission.marks_obtained = dto.marks_obtained;
            submission.feedback = dto.feedback?.trim() || '';
            submission.graded_by_id = user.id;
            submission.graded_at = new Date();
            const saved = await repository.save(submission);
            await this.audit(manager, 'UPDATE', user.id, before, saved, ipAddress);
            return { submission: saved, assignment };
        });
        const student = await this.dataSource
            .getRepository(user_entity_1.User)
            .findOne({ where: { id: result.submission.student_id } });
        if (student)
            await this.notificationsService.sendGradeEmail(student.id, student.email, result.assignment.title, dto.marks_obtained, Number(result.assignment.max_marks), dto.feedback);
        return {
            message: 'Submission graded successfully',
            submission: result.submission,
        };
    }
    async lockAssignment(manager, id) {
        const assignment = await manager.findOne(assignment_entity_1.Assignment, {
            where: { id },
            lock: { mode: 'pessimistic_write' },
        });
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        const course = await manager.findOne(course_entity_1.Course, {
            where: { id: assignment.course_id },
        });
        if (!course)
            throw new common_1.NotFoundException('Course not found');
        assignment.course = course;
        return assignment;
    }
    async assertCanSubmit(manager, assignment, studentId) {
        if (assignment.course.status !== course_status_enum_1.CourseStatus.PUBLISHED)
            throw new common_1.BadRequestException('Submissions require a published course');
        if (new Date(assignment.deadline).getTime() <= Date.now())
            throw new common_1.BadRequestException('The assignment submission deadline has passed');
        const enrollment = await manager.findOne(enrollment_entity_1.Enrollment, {
            where: {
                course_id: assignment.course_id,
                student_id: studentId,
                status: (0, typeorm_1.In)([enrollment_status_enum_1.EnrollmentStatus.ACTIVE, enrollment_status_enum_1.EnrollmentStatus.COMPLETED]),
            },
        });
        if (!enrollment)
            throw new common_1.ForbiddenException('You must be enrolled to submit this assignment');
    }
    assertInstructor(assignment, user, allowAdmin = false) {
        if (allowAdmin && user.role === user_role_enum_1.UserRole.ADMIN)
            return;
        if (user.role !== user_role_enum_1.UserRole.INSTRUCTOR ||
            assignment.course.instructor_id !== user.id)
            throw new common_1.ForbiddenException('You do not own this course');
    }
    studentView(row) {
        const { recommended_marks: _recommendedMarks, recommendation_feedback: _recommendationFeedback, recommended_by_id: _recommendedBy, recommended_at: _recommendedAt, ...visible } = row;
        return visible;
    }
    async audit(manager, action, userId, before, after, ipAddress) {
        await manager.save(audit_log_entity_1.AuditLog, manager.create(audit_log_entity_1.AuditLog, {
            user_id: userId,
            action,
            entity_type: 'SUBMISSION',
            entity_id: after.id,
            old_value: before,
            new_value: { ...after },
            ip_address: ipAddress ?? null,
        }));
    }
};
exports.SubmissionsService = SubmissionsService;
exports.SubmissionsService = SubmissionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        notifications_service_1.NotificationsService])
], SubmissionsService);
//# sourceMappingURL=submissions.service.js.map