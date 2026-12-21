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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const user_role_enum_1 = require("../common/enums/user-role.enum");
const admin_service_1 = require("./admin.service");
const assign_ta_dto_1 = require("./dto/assign-ta.dto");
const ta_assignment_query_dto_1 = require("./dto/ta-assignment-query.dto");
const create_instructor_dto_1 = require("./dto/create-instructor.dto");
const instructor_admin_query_dto_1 = require("./dto/instructor-admin-query.dto");
const update_profile_dto_1 = require("../users/dto/update-profile.dto");
const update_user_status_dto_1 = require("../users/dto/update-user-status.dto");
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    getDashboard() {
        return this.adminService.getDashboard();
    }
    assignTeachingAssistant(dto) {
        return this.adminService.assignTeachingAssistant(dto);
    }
    listTeachingAssistantAssignments(query) {
        return this.adminService.listTeachingAssistantAssignments(query);
    }
    getTeachingAssistantAssignment(id) {
        return this.adminService.getTeachingAssistantAssignment(id);
    }
    removeTeachingAssistantAssignment(id) {
        return this.adminService.removeTeachingAssistantAssignment(id);
    }
    createInstructor(dto) {
        return this.adminService.createInstructor(dto);
    }
    listInstructors(query) {
        return this.adminService.listInstructors(query);
    }
    getInstructor(id) {
        return this.adminService.getInstructor(id);
    }
    updateInstructor(id, dto) {
        return this.adminService.updateInstructor(id, dto);
    }
    updateInstructorStatus(id, dto, adminId) {
        return this.adminService.updateInstructorStatus(id, dto, adminId);
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get administrative dashboard statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Aggregate platform counts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Post)('teaching-assistant-assignments'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign a teaching assistant to a course' }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'User is not an active teaching assistant',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'TA user or course not found' }),
    (0, swagger_1.ApiResponse)({
        status: 409,
        description: 'TA is already assigned to the course',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [assign_ta_dto_1.AssignTaDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "assignTeachingAssistant", null);
__decorate([
    (0, common_1.Get)('teaching-assistant-assignments'),
    (0, swagger_1.ApiOperation)({ summary: 'List TA-course assignments' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Paginated assignments with TA and course details',
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [ta_assignment_query_dto_1.TaAssignmentQueryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listTeachingAssistantAssignments", null);
__decorate([
    (0, common_1.Get)('teaching-assistant-assignments/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get one TA-course assignment' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Assignment with TA and course details',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Assignment not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getTeachingAssistantAssignment", null);
__decorate([
    (0, common_1.Delete)('teaching-assistant-assignments/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove a TA-course assignment' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Assignment not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "removeTeachingAssistantAssignment", null);
__decorate([
    (0, common_1.Post)('instructors'),
    (0, swagger_1.ApiOperation)({ summary: 'Create an instructor account' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Email already registered' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_instructor_dto_1.CreateInstructorDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createInstructor", null);
__decorate([
    (0, common_1.Get)('instructors'),
    (0, swagger_1.ApiOperation)({ summary: 'List instructors with pagination and filters' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Paginated instructor profiles' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [instructor_admin_query_dto_1.InstructorAdminQueryDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listInstructors", null);
__decorate([
    (0, common_1.Get)('instructors/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get instructor profile and course statistics' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Instructor not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getInstructor", null);
__decorate([
    (0, common_1.Patch)('instructors/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update permitted instructor profile fields' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Instructor not found' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Email already registered' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateInstructor", null);
__decorate([
    (0, common_1.Patch)('instructors/:id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Activate or deactivate an instructor account' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Instructor not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_user_status_dto_1.UpdateUserStatusDto, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateInstructorStatus", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, swagger_1.ApiTags)('Administration'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map