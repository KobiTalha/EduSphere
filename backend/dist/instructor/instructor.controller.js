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
exports.InstructorController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const instructor_service_1 = require("./instructor.service");
const instructor_list_query_dto_1 = require("./dto/instructor-list-query.dto");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let InstructorController = class InstructorController {
    instructorService;
    constructor(instructorService) {
        this.instructorService = instructorService;
    }
    getDashboard(instructorId) {
        return this.instructorService.getDashboard(instructorId);
    }
    getMyCourses(instructorId, query) {
        return this.instructorService.getMyCourses(instructorId, query);
    }
    getCourseStudents(courseId, instructorId, query) {
        return this.instructorService.getCourseStudents(courseId, instructorId, query);
    }
};
exports.InstructorController = InstructorController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get instructor dashboard statistics',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Instructor dashboard retrieved successfully',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InstructorController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('courses'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get courses owned by the instructor',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Instructor courses retrieved successfully',
    }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, instructor_list_query_dto_1.InstructorListQueryDto]),
    __metadata("design:returntype", void 0)
], InstructorController.prototype, "getMyCourses", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/students'),
    (0, swagger_1.ApiOperation)({
        summary: 'Get enrolled students in an instructor course',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Course students retrieved successfully',
    }),
    __param(0, (0, common_1.Param)('courseId', common_1.ParseUUIDPipe)),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, instructor_list_query_dto_1.InstructorListQueryDto]),
    __metadata("design:returntype", void 0)
], InstructorController.prototype, "getCourseStudents", null);
exports.InstructorController = InstructorController = __decorate([
    (0, swagger_1.ApiTags)('Instructor'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.Controller)('instructor'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.INSTRUCTOR),
    __metadata("design:paramtypes", [instructor_service_1.InstructorService])
], InstructorController);
//# sourceMappingURL=instructor.controller.js.map