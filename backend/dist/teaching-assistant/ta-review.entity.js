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
exports.TaReview = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const submission_entity_1 = require("../submissions/submission.entity");
let TaReview = class TaReview {
    id;
    submission_id;
    teaching_assistant_id;
    recommended_marks;
    feedback;
    created_at;
    submission;
    teaching_assistant;
};
exports.TaReview = TaReview;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], TaReview.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], TaReview.prototype, "submission_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid' }),
    __metadata("design:type", String)
], TaReview.prototype, "teaching_assistant_id", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'numeric',
        precision: 6,
        scale: 2,
    }),
    __metadata("design:type", Number)
], TaReview.prototype, "recommended_marks", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'text',
        nullable: true,
    }),
    __metadata("design:type", Object)
], TaReview.prototype, "feedback", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], TaReview.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => submission_entity_1.Submission, {
        nullable: false,
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'submission_id' }),
    __metadata("design:type", submission_entity_1.Submission)
], TaReview.prototype, "submission", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, {
        nullable: false,
        onDelete: 'RESTRICT',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'teaching_assistant_id' }),
    __metadata("design:type", user_entity_1.User)
], TaReview.prototype, "teaching_assistant", void 0);
exports.TaReview = TaReview = __decorate([
    (0, typeorm_1.Entity)('ta_reviews'),
    (0, typeorm_1.Index)(['submission_id']),
    (0, typeorm_1.Index)(['teaching_assistant_id']),
    (0, typeorm_1.Check)('CHK_ta_review_marks', '"recommended_marks" >= 0')
], TaReview);
//# sourceMappingURL=ta-review.entity.js.map