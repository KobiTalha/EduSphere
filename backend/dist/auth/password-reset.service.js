"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PasswordResetService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordResetService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const crypto_1 = require("crypto");
const bcrypt = __importStar(require("bcrypt"));
const user_entity_1 = require("../users/user.entity");
const mail_service_1 = require("../mail/mail.service");
const password_reset_entity_1 = require("./password-reset.entity");
let PasswordResetService = PasswordResetService_1 = class PasswordResetService {
    dataSource;
    mail;
    logger = new common_1.Logger(PasswordResetService_1.name);
    constructor(dataSource, mail) {
        this.dataSource = dataSource;
        this.mail = mail;
    }
    async request(email) {
        const token = (0, crypto_1.randomBytes)(32).toString('hex');
        const hash = this.hash(token);
        const recipient = await this.dataSource.transaction(async (manager) => {
            const user = await manager.findOne(user_entity_1.User, {
                where: { email },
                lock: { mode: 'pessimistic_write' },
            });
            if (!user?.is_active)
                return null;
            const existing = await manager.findOne(password_reset_entity_1.PasswordReset, {
                where: { user_id: user.id },
            });
            if (existing && existing.expires_at.getTime() > Date.now() + 14 * 60_000)
                return null;
            await manager.save(password_reset_entity_1.PasswordReset, manager.create(password_reset_entity_1.PasswordReset, {
                user_id: user.id,
                token_hash: hash,
                expires_at: new Date(Date.now() + 15 * 60_000),
            }));
            return user.email;
        });
        if (recipient) {
            try {
                await this.mail.sendMail(recipient, 'Reset your EduSphere password', `<p>Your password reset token is:</p><p><code>${token}</code></p><p>Use it with your new password in the password reset form or API. It expires in 15 minutes and can be used once. If you did not request this, ignore this message.</p>`);
            }
            catch {
                await this.dataSource
                    .getRepository(password_reset_entity_1.PasswordReset)
                    .delete({ token_hash: hash });
                this.logger.warn('Password reset email could not be delivered');
            }
        }
        return {
            message: 'If the account is eligible, password reset instructions will be emailed.',
        };
    }
    async reset(token, password) {
        const tokenHash = this.hash(token);
        const candidate = await this.dataSource
            .getRepository(password_reset_entity_1.PasswordReset)
            .findOne({ where: { token_hash: tokenHash } });
        if (!candidate || candidate.expires_at.getTime() <= Date.now())
            throw this.invalidToken();
        const passwordHash = await bcrypt.hash(password, 12);
        await this.dataSource.transaction(async (manager) => {
            const user = await manager.findOne(user_entity_1.User, {
                where: { id: candidate.user_id },
                lock: { mode: 'pessimistic_write' },
            });
            const reset = await manager.findOne(password_reset_entity_1.PasswordReset, {
                where: { user_id: candidate.user_id, token_hash: tokenHash },
                lock: { mode: 'pessimistic_write' },
            });
            if (!user?.is_active ||
                !reset ||
                reset.expires_at.getTime() <= Date.now())
                throw this.invalidToken();
            user.password_hash = passwordHash;
            user.token_version = (user.token_version ?? 0) + 1;
            await manager.save(user_entity_1.User, user);
            await manager.delete(password_reset_entity_1.PasswordReset, { user_id: user.id });
        });
        return {
            message: 'Password updated. Log in again with your new password.',
        };
    }
    hash(token) {
        return (0, crypto_1.createHash)('sha256').update(token).digest('hex');
    }
    invalidToken() {
        return new common_1.BadRequestException('Invalid or expired password reset token');
    }
};
exports.PasswordResetService = PasswordResetService;
exports.PasswordResetService = PasswordResetService = PasswordResetService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        mail_service_1.MailService])
], PasswordResetService);
//# sourceMappingURL=password-reset.service.js.map