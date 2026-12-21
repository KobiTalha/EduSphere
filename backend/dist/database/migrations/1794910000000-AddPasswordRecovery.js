"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddPasswordRecovery1794910000000 = void 0;
class AddPasswordRecovery1794910000000 {
    async up(queryRunner) {
        await queryRunner.query('ALTER TABLE "users" ADD "token_version" integer NOT NULL DEFAULT 0');
        await queryRunner.query(`CREATE TABLE "password_resets" (
      "user_id" uuid PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
      "token_hash" varchar(64) NOT NULL UNIQUE,
      "expires_at" timestamp NOT NULL
    )`);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE "password_resets"');
        await queryRunner.query('ALTER TABLE "users" DROP COLUMN "token_version"');
    }
}
exports.AddPasswordRecovery1794910000000 = AddPasswordRecovery1794910000000;
//# sourceMappingURL=1794910000000-AddPasswordRecovery.js.map