"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
const typeorm_1 = require("@nestjs/typeorm");
const user_entity_1 = require("../users/user.entity");
const course_entity_1 = require("../courses/course.entity");
const teaching_assistant_assignment_entity_1 = require("../teaching-assistant/teaching-assistant-assignment.entity");
const enrollment_entity_1 = require("../enrollments/enrollment.entity");
const assignment_entity_1 = require("../assignments/assignment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const audit_log_entity_1 = require("../audit-logs/audit-log.entity");
const users_module_1 = require("../users/users.module");
const auth_module_1 = require("../auth/auth.module");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                user_entity_1.User,
                course_entity_1.Course,
                teaching_assistant_assignment_entity_1.TeachingAssistantAssignment,
                enrollment_entity_1.Enrollment,
                assignment_entity_1.Assignment,
                submission_entity_1.Submission,
                audit_log_entity_1.AuditLog,
            ]),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
        ],
        controllers: [admin_controller_1.AdminController],
        providers: [admin_service_1.AdminService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map