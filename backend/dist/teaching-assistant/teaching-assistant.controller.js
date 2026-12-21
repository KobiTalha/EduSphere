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
exports.TeachingAssistantController = void 0;
const user_role_enum_1 = require("../common/enums/user-role.enum");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const recommend_submission_dto_1 = require("../submissions/dto/recommend-submission.dto");
const teaching_assistant_service_1 = require("./teaching-assistant.service");
let TeachingAssistantController = class TeachingAssistantController {
    teachingAssistantService;
    constructor(teachingAssistantService) {
        this.teachingAssistantService = teachingAssistantService;
    }
    listAssignedCourses(userId) {
        return this.teachingAssistantService.listAssignedCourses(userId);
    }
    listSubmissions(assignmentId, userId) {
        return this.teachingAssistantService.listSubmissions(assignmentId, userId);
    }
    recommend(submissionId, dto, userId, request) {
        return this.teachingAssistantService.recommend(submissionId, dto, userId, request.ip);
    }
    getReviewHistory(submissionId, user) {
        return this.teachingAssistantService.getReviewHistory(submissionId, user);
    }
};
exports.TeachingAssistantController = TeachingAssistantController;
__decorate([
    (0, common_1.Get)('courses'),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TeachingAssistantController.prototype, "listAssignedCourses", null);
__decorate([
    (0, common_1.Get)('assignments/:assignmentId/submissions'),
    __param(0, (0, common_1.Param)('assignmentId', common_1.ParseUUIDPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TeachingAssistantController.prototype, "listSubmissions", null);
__decorate([
    (0, common_1.Patch)('submissions/:submissionId/recommendation'),
    __param(0, (0, common_1.Param)('submissionId', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, recommend_submission_dto_1.RecommendSubmissionDto, String, Object]),
    __metadata("design:returntype", void 0)
], TeachingAssistantController.prototype, "recommend", null);
__decorate([
    (0, common_1.Get)('submissions/:submissionId/reviews'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.TA, user_role_enum_1.UserRole.INSTRUCTOR, user_role_enum_1.UserRole.ADMIN),
    __param(0, (0, common_1.Param)('submissionId', common_1.ParseUUIDPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], TeachingAssistantController.prototype, "getReviewHistory", null);
exports.TeachingAssistantController = TeachingAssistantController = __decorate([
    (0, common_1.Controller)('teaching-assistant'),
    (0, swagger_1.ApiTags)('Teaching Assistant'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.TA),
    __metadata("design:paramtypes", [teaching_assistant_service_1.TeachingAssistantService])
], TeachingAssistantController);
//# sourceMappingURL=teaching-assistant.controller.js.map