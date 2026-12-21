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
exports.TeachingAssistantAssignment = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const course_entity_1 = require("../courses/course.entity");
let TeachingAssistantAssignment = class TeachingAssistantAssignment {
    id;
    teaching_assistant_id;
    course_id;
    teaching_assistant;
    course;
};
exports.TeachingAssistantAssignment = TeachingAssistantAssignment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], TeachingAssistantAssignment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], TeachingAssistantAssignment.prototype, "teaching_assistant_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], TeachingAssistantAssignment.prototype, "course_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: false, onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'teaching_assistant_id' }),
    __metadata("design:type", user_entity_1.User)
], TeachingAssistantAssignment.prototype, "teaching_assistant", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, { nullable: false, onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], TeachingAssistantAssignment.prototype, "course", void 0);
exports.TeachingAssistantAssignment = TeachingAssistantAssignment = __decorate([
    (0, typeorm_1.Entity)('teaching_assistant_assignments'),
    (0, typeorm_1.Unique)('UQ_ta_course', ['teaching_assistant_id', 'course_id']),
    (0, typeorm_1.Index)(['course_id'])
], TeachingAssistantAssignment);
//# sourceMappingURL=teaching-assistant-assignment.entity.js.map