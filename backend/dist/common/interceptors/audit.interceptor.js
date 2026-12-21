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
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const rxjs_1 = require("rxjs");
const user_entity_1 = require("../../users/user.entity");
const category_entity_1 = require("../../categories/category.entity");
const course_entity_1 = require("../../courses/course.entity");
const lesson_entity_1 = require("../../lessons/lesson.entity");
const assignment_entity_1 = require("../../assignments/assignment.entity");
const submission_entity_1 = require("../../submissions/submission.entity");
const teaching_assistant_assignment_entity_1 = require("../../teaching-assistant/teaching-assistant-assignment.entity");
const audit_log_entity_1 = require("../../audit-logs/audit-log.entity");
const entityByPath = [
    [/\/auth\/register(?:\/|$)/, user_entity_1.User, 'USER'],
    [
        /\/admin\/teaching-assistant-assignments(?:\/|$)/,
        teaching_assistant_assignment_entity_1.TeachingAssistantAssignment,
        'TEACHING_ASSISTANT_ASSIGNMENT',
    ],
    [/\/admin\/instructors(?:\/|$)/, user_entity_1.User, 'USER'],
    [/\/users(?:\/|$)/, user_entity_1.User, 'USER'],
    [/\/categories(?:\/|$)/, category_entity_1.Category, 'CATEGORY'],
    [/\/courses\/[^/]+\/lessons(?:\/|$)/, lesson_entity_1.Lesson, 'LESSON'],
    [/\/lessons(?:\/|$)/, lesson_entity_1.Lesson, 'LESSON'],
    [/\/courses\/[^/]+\/assignments(?:\/|$)/, assignment_entity_1.Assignment, 'ASSIGNMENT'],
    [
        /\/teaching-assistant\/submissions\/[^/]+\/recommendation(?:\/|$)/,
        submission_entity_1.Submission,
        'SUBMISSION',
    ],
    [/\/assignments(?:\/|$)/, assignment_entity_1.Assignment, 'ASSIGNMENT'],
    [/\/courses(?:\/|$)/, course_entity_1.Course, 'COURSE'],
];
let AuditInterceptor = class AuditInterceptor {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    intercept(context, next) {
        const http = context.switchToHttp();
        const request = http.getRequest();
        const method = request.method.toUpperCase();
        if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
            return next.handle();
        }
        const routePath = `${request.baseUrl ?? ''}${request.route?.path ?? request.path}`;
        if (/\/enroll(?:\/|$)|\/assignments\/[^/]+\/submissions(?:\/|$)|\/submissions\/[^/]+(?:\/grade|\/recommendation)?$/.test(routePath)) {
            return next.handle();
        }
        const match = entityByPath.find(([pattern]) => pattern.test(routePath));
        if (!match)
            return next.handle();
        const [, EntityClass, entityType] = match;
        const routeParams = request.params;
        const id = routeParams.id ??
            routeParams.lessonId ??
            routeParams.assignmentId ??
            routeParams.submissionId ??
            (routePath.endsWith('/me') ? request.user?.id : undefined);
        const repository = this.dataSource.getRepository(EntityClass);
        return new rxjs_1.Observable((subscriber) => {
            void (async () => {
                const oldValue = id
                    ? await repository.findOne({ where: { id } })
                    : null;
                next
                    .handle()
                    .pipe((0, rxjs_1.mergeMap)(async (result) => {
                    const payload = this.unwrap(result);
                    const entityId = id ?? this.readId(payload);
                    const newValue = entityId
                        ? await repository.findOne({ where: { id: entityId } })
                        : null;
                    const audit = this.dataSource.getRepository(audit_log_entity_1.AuditLog).create({
                        user_id: request.user?.id ??
                            (entityType === 'USER' && method === 'POST'
                                ? entityId
                                : null),
                        action: this.actionFor(method),
                        entity_type: entityType,
                        entity_id: entityId ?? null,
                        old_value: this.safeJson(oldValue),
                        new_value: newValue
                            ? this.safeJson(newValue)
                            : method === 'DELETE'
                                ? null
                                : this.safeJson(payload),
                        details: { method, path: request.originalUrl },
                        ip_address: request.ip ?? null,
                    });
                    await this.dataSource.getRepository(audit_log_entity_1.AuditLog).save(audit);
                    return result;
                }))
                    .subscribe({
                    next: (value) => subscriber.next(value),
                    error: (error) => subscriber.error(error),
                    complete: () => subscriber.complete(),
                });
            })().catch((error) => subscriber.error(error));
        });
    }
    actionFor(method) {
        if (method === 'POST')
            return 'CREATE';
        if (method === 'DELETE')
            return 'DELETE';
        return 'UPDATE';
    }
    unwrap(value) {
        if (value && typeof value === 'object' && 'data' in value) {
            return value.data;
        }
        return value;
    }
    readId(value) {
        if (!value)
            return undefined;
        if (typeof value.id === 'string')
            return value.id;
        for (const key of [
            'user',
            'course',
            'lesson',
            'assignment',
            'submission',
            'enrollment',
        ]) {
            const nested = value[key];
            if (nested && typeof nested === 'object') {
                const nestedId = nested.id;
                if (typeof nestedId === 'string')
                    return nestedId;
            }
        }
        for (const containerKey of [
            'data',
            'user',
            'course',
            'lesson',
            'assignment',
        ]) {
            const nestedContainer = value[containerKey];
            if (nestedContainer && typeof nestedContainer === 'object') {
                const nestedId = nestedContainer.id;
                if (typeof nestedId === 'string')
                    return nestedId;
            }
        }
        if (value.data && typeof value.data === 'object') {
            const nestedId = value.data.id;
            if (typeof nestedId === 'string')
                return nestedId;
        }
        return undefined;
    }
    safeJson(value) {
        if (!value || typeof value !== 'object')
            return null;
        const redact = (input) => {
            if (Array.isArray(input))
                return input.map(redact);
            if (!input || typeof input !== 'object')
                return input;
            return Object.fromEntries(Object.entries(input)
                .filter(([key]) => !/(password|token|secret)/i.test(key))
                .map(([key, child]) => [key, redact(child)]));
        };
        return JSON.parse(JSON.stringify(redact(value)));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map