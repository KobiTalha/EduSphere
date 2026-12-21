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
exports.TeachingAssistantService = void 0;
const course_entity_1 = require("../courses/course.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const teaching_assistant_assignment_entity_1 = require("./teaching-assistant-assignment.entity");
const ta_review_entity_1 = require("./ta-review.entity");
const assignment_entity_1 = require("../assignments/assignment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const audit_log_entity_1 = require("../audit-logs/audit-log.entity");
let TeachingAssistantService = class TeachingAssistantService {
    taAssignments;
    assignments;
    submissions;
    auditLogs;
    taReviews;
    dataSource;
    constructor(taAssignments, assignments, submissions, auditLogs, taReviews, dataSource) {
        this.taAssignments = taAssignments;
        this.assignments = assignments;
        this.submissions = submissions;
        this.auditLogs = auditLogs;
        this.taReviews = taReviews;
        this.dataSource = dataSource;
    }
    async listAssignedCourses(userId) {
        return this.taAssignments.find({
            where: {
                teaching_assistant_id: userId,
            },
            relations: {
                course: true,
            },
            select: {
                id: true,
                course_id: true,
                course: {
                    id: true,
                    title: true,
                    status: true,
                },
            },
        });
    }
    async listSubmissions(assignmentId, userId) {
        const assignment = await this.assignments.findOne({
            where: {
                id: assignmentId,
            },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment not found');
        }
        await this.assertAssigned(assignment.course_id, userId);
        return this.submissions.find({
            where: {
                assignment_id: assignmentId,
            },
            relations: {
                student: true,
            },
            select: {
                id: true,
                assignment_id: true,
                student_id: true,
                submission_url: true,
                submitted_at: true,
                recommended_marks: true,
                recommendation_feedback: true,
                recommended_by_id: true,
                recommended_at: true,
                student: {
                    id: true,
                    full_name: true,
                },
            },
            order: {
                submitted_at: 'ASC',
            },
        });
    }
    async recommend(submissionId, dto, userId, ipAddress) {
        return this.dataSource.transaction(async (manager) => {
            const submissionRepo = manager.getRepository(submission_entity_1.Submission);
            const assignmentRepo = manager.getRepository(assignment_entity_1.Assignment);
            const taAssignmentRepo = manager.getRepository(teaching_assistant_assignment_entity_1.TeachingAssistantAssignment);
            const reviewRepo = manager.getRepository(ta_review_entity_1.TaReview);
            const auditRepo = manager.getRepository(audit_log_entity_1.AuditLog);
            const submission = await submissionRepo
                .createQueryBuilder('submission')
                .setLock('pessimistic_write')
                .where('submission.id = :submissionId', {
                submissionId,
            })
                .getOne();
            if (!submission) {
                throw new common_1.NotFoundException('Submission not found');
            }
            if (submission.graded_at || submission.marks_obtained != null) {
                throw new common_1.ConflictException('Finalized submissions cannot receive new TA recommendations');
            }
            const assignment = await assignmentRepo.findOne({
                where: {
                    id: submission.assignment_id,
                },
            });
            if (!assignment) {
                throw new common_1.NotFoundException('Assignment not found');
            }
            const taAssignment = await taAssignmentRepo.findOne({
                where: {
                    course_id: assignment.course_id,
                    teaching_assistant_id: userId,
                },
            });
            if (!taAssignment) {
                throw new common_1.ForbiddenException('You are not assigned to this course');
            }
            const marks = Number(dto.marks);
            const maximumMarks = Number(assignment.max_marks);
            if (!Number.isFinite(marks) || marks < 0 || marks > maximumMarks) {
                throw new common_1.BadRequestException('Recommended marks must be between 0 and the assignment maximum marks');
            }
            const review = reviewRepo.create({
                submission_id: submission.id,
                teaching_assistant_id: userId,
                recommended_marks: marks,
                feedback: dto.feedback ?? null,
            });
            await reviewRepo.save(review);
            const previousValues = {
                recommended_marks: submission.recommended_marks,
                recommendation_feedback: submission.recommendation_feedback,
                recommended_by_id: submission.recommended_by_id,
                recommended_at: submission.recommended_at,
            };
            submission.recommended_marks = marks;
            submission.recommendation_feedback = dto.feedback ?? null;
            submission.recommended_by_id = userId;
            submission.recommended_at = new Date();
            const saved = await submissionRepo.save(submission);
            const audit = auditRepo.create({
                user_id: userId,
                action: 'UPDATE',
                entity_type: 'SUBMISSION',
                entity_id: saved.id,
                old_value: previousValues,
                new_value: {
                    recommended_marks: marks,
                    recommendation_feedback: dto.feedback ?? null,
                    recommended_by_id: userId,
                    recommended_at: saved.recommended_at,
                },
                details: {
                    action: 'TA_GRADE_RECOMMENDED',
                    assignment_id: assignment.id,
                    course_id: assignment.course_id,
                    review_id: review.id,
                },
                ip_address: ipAddress ?? null,
            });
            await auditRepo.save(audit);
            return {
                message: 'Recommendation saved successfully',
                submission_id: saved.id,
                review_id: review.id,
                recommended_marks: saved.recommended_marks,
                recommendation_feedback: saved.recommendation_feedback,
                recommended_at: saved.recommended_at,
            };
        });
    }
    async getReviewHistory(submissionId, user) {
        const submission = await this.submissions.findOne({
            where: { id: submissionId },
        });
        if (!submission) {
            throw new common_1.NotFoundException('Submission not found');
        }
        const assignment = await this.assignments.findOne({
            where: { id: submission.assignment_id },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment not found');
        }
        if (user.role === user_role_enum_1.UserRole.TA) {
            await this.assertAssigned(assignment.course_id, user.id);
        }
        else if (user.role === user_role_enum_1.UserRole.INSTRUCTOR) {
            const course = await this.dataSource
                .getRepository(course_entity_1.Course)
                .findOne({
                where: { id: assignment.course_id, instructor_id: user.id },
            });
            if (!course)
                throw new common_1.ForbiddenException('You do not own this course');
        }
        else if (user.role !== user_role_enum_1.UserRole.ADMIN) {
            throw new common_1.ForbiddenException('Review history is restricted to course staff');
        }
        const reviews = await this.taReviews.find({
            where: { submission_id: submissionId },
            relations: {
                teaching_assistant: true,
            },
            order: {
                created_at: 'DESC',
            },
        });
        return reviews.map((review) => ({
            id: review.id,
            submission_id: review.submission_id,
            teaching_assistant_id: review.teaching_assistant_id,
            teaching_assistant_name: review.teaching_assistant?.full_name ?? null,
            recommended_marks: review.recommended_marks,
            feedback: review.feedback,
            created_at: review.created_at,
        }));
    }
    async assertAssigned(courseId, userId) {
        const assignment = await this.taAssignments.findOne({
            where: {
                course_id: courseId,
                teaching_assistant_id: userId,
            },
        });
        if (!assignment) {
            throw new common_1.ForbiddenException('You are not assigned to this course');
        }
    }
};
exports.TeachingAssistantService = TeachingAssistantService;
exports.TeachingAssistantService = TeachingAssistantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(teaching_assistant_assignment_entity_1.TeachingAssistantAssignment)),
    __param(1, (0, typeorm_1.InjectRepository)(assignment_entity_1.Assignment)),
    __param(2, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __param(3, (0, typeorm_1.InjectRepository)(audit_log_entity_1.AuditLog)),
    __param(4, (0, typeorm_1.InjectRepository)(ta_review_entity_1.TaReview)),
    __param(5, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], TeachingAssistantService);
//# sourceMappingURL=teaching-assistant.service.js.map