"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpandUserEmailLength1795000000000 = void 0;
class ExpandUserEmailLength1795000000000 {
    name = 'ExpandUserEmailLength1795000000000';
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" ALTER COLUMN "email" TYPE character varying(254)');
    }
    async down(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" ALTER COLUMN "email" TYPE character varying(150)');
    }
}
exports.ExpandUserEmailLength1795000000000 = ExpandUserEmailLength1795000000000;
//# sourceMappingURL=1795000000000-ExpandUserEmailLength.js.map