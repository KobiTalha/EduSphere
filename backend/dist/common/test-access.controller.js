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
exports.TestAccessController = void 0;
const common_1 = require("@nestjs/common");
const roles_decorator_1 = require("./decorators/roles.decorator");
const current_user_decorator_1 = require("./decorators/current-user.decorator");
const user_role_enum_1 = require("./enums/user-role.enum");
let TestAccessController = class TestAccessController {
    getProfile(user) {
        return {
            message: 'Authenticated successfully',
            user,
        };
    }
    adminOnly() {
        return {
            message: 'Welcome, administrator',
        };
    }
    instructorOnly() {
        return {
            message: 'Welcome, instructor',
        };
    }
    studentOnly() {
        return {
            message: 'Welcome, student',
        };
    }
    taOnly() {
        return {
            message: 'Welcome, teaching assistant',
        };
    }
};
exports.TestAccessController = TestAccessController;
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TestAccessController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Get)('admin'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.ADMIN),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TestAccessController.prototype, "adminOnly", null);
__decorate([
    (0, common_1.Get)('instructor'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.INSTRUCTOR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TestAccessController.prototype, "instructorOnly", null);
__decorate([
    (0, common_1.Get)('student'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.STUDENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TestAccessController.prototype, "studentOnly", null);
__decorate([
    (0, common_1.Get)('ta'),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.TA),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TestAccessController.prototype, "taOnly", null);
exports.TestAccessController = TestAccessController = __decorate([
    (0, common_1.Controller)('test-access')
], TestAccessController);
//# sourceMappingURL=test-access.controller.js.map