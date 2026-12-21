"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertTaAssigned = assertTaAssigned;
const common_1 = require("@nestjs/common");
const teaching_assistant_assignment_entity_1 = require("../teaching-assistant/teaching-assistant-assignment.entity");
async function assertTaAssigned(manager, courseId, userId) {
    const assignment = await manager.findOne(teaching_assistant_assignment_entity_1.TeachingAssistantAssignment, {
        where: { course_id: courseId, teaching_assistant_id: userId },
    });
    if (!assignment)
        throw new common_1.ForbiddenException('You are not assigned to this course');
}
//# sourceMappingURL=course-access.js.map