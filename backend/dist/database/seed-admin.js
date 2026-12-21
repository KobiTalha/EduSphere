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
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const bcrypt = __importStar(require("bcrypt"));
const data_source_1 = require("./data-source");
const user_entity_1 = require("../users/user.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
async function seedAdmin() {
    try {
        await data_source_1.AppDataSource.initialize();
        const repository = data_source_1.AppDataSource.getRepository(user_entity_1.User);
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        const fullName = process.env.ADMIN_NAME;
        if (!email || !password || !fullName) {
            throw new Error('Admin environment variables are missing');
        }
        if (Buffer.byteLength(password, 'utf8') > 72) {
            throw new Error('Admin password exceeds bcrypt 72-byte limit');
        }
        const existing = await repository.findOne({
            where: { email },
        });
        if (existing) {
            console.log('Admin account already exists.');
            return;
        }
        const passwordHash = await bcrypt.hash(password, 12);
        const admin = repository.create({
            full_name: fullName,
            email,
            password_hash: passwordHash,
            role: user_role_enum_1.UserRole.ADMIN,
            is_active: true,
        });
        await repository.save(admin);
        console.log('Initial administrator created successfully.');
    }
    catch (error) {
        console.error('Admin seeding failed:', error);
        process.exitCode = 1;
    }
    finally {
        if (data_source_1.AppDataSource.isInitialized) {
            await data_source_1.AppDataSource.destroy();
        }
    }
}
seedAdmin();
//# sourceMappingURL=seed-admin.js.map