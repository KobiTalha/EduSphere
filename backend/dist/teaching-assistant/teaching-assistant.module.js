"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeachingAssistantModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const teaching_assistant_controller_1 = require("./teaching-assistant.controller");
const teaching_assistant_service_1 = require("./teaching-assistant.service");
const teaching_assistant_assignment_entity_1 = require("./teaching-assistant-assignment.entity");
const ta_review_entity_1 = require("./ta-review.entity");
const assignment_entity_1 = require("../assignments/assignment.entity");
const submission_entity_1 = require("../submissions/submission.entity");
const audit_log_entity_1 = require("../audit-logs/audit-log.entity");
let TeachingAssistantModule = class TeachingAssistantModule {
};
exports.TeachingAssistantModule = TeachingAssistantModule;
exports.TeachingAssistantModule = TeachingAssistantModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                teaching_assistant_assignment_entity_1.TeachingAssistantAssignment,
                ta_review_entity_1.TaReview,
                assignment_entity_1.Assignment,
                submission_entity_1.Submission,
                audit_log_entity_1.AuditLog,
            ]),
        ],
        controllers: [teaching_assistant_controller_1.TeachingAssistantController],
        providers: [teaching_assistant_service_1.TeachingAssistantService],
        exports: [teaching_assistant_service_1.TeachingAssistantService],
    })
], TeachingAssistantModule);
//# sourceMappingURL=teaching-assistant.module.js.map