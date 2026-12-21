"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditChangeValues1794233421571 = void 0;
class AuditChangeValues1794233421571 {
    name = 'AuditChangeValues1794233421571';
    async up(queryRunner) {
        await queryRunner.query(`ALTER TABLE "audit_logs" ADD "old_value" jsonb`);
        await queryRunner.query(`ALTER TABLE "audit_logs" ADD "new_value" jsonb`);
    }
    async down(queryRunner) {
        await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "new_value"`);
        await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "old_value"`);
    }
}
exports.AuditChangeValues1794233421571 = AuditChangeValues1794233421571;
//# sourceMappingURL=1794233421571-AuditChangeValues.js.map