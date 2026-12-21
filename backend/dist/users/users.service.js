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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const course_entity_1 = require("../courses/course.entity");
const course_status_enum_1 = require("../common/enums/course-status.enum");
const typeorm_1 = require("typeorm");
const common_1 = require("@nestjs/common");
const typeorm_2 = require("@nestjs/typeorm");
const typeorm_3 = require("typeorm");
const user_entity_1 = require("./user.entity");
const user_role_enum_1 = require("../common/enums/user-role.enum");
let UsersService = class UsersService {
    userRepository;
    dataSource;
    constructor(userRepository, dataSource) {
        this.userRepository = userRepository;
        this.dataSource = dataSource;
    }
    async create(data) {
        const existingUser = await this.findByEmail(data.email);
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered');
        }
        const user = this.userRepository.create({
            ...data,
            role: data.role ?? user_role_enum_1.UserRole.STUDENT,
        });
        return this.userRepository.save(user);
    }
    async findByEmail(email) {
        return this.userRepository.findOne({
            where: { email },
        });
    }
    async findByEmailWithPassword(email) {
        return this.userRepository
            .createQueryBuilder('user')
            .addSelect('user.password_hash')
            .where('user.email = :email', { email })
            .getOne();
    }
    async findById(id) {
        const user = await this.userRepository.findOne({
            where: { id },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return user;
    }
    async getAllUsers(page = 1, limit = 10) {
        const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
        const safeLimit = Number.isFinite(limit) && limit >= 1
            ? Math.min(100, Math.floor(limit))
            : 10;
        const [users, total] = await this.userRepository.findAndCount({
            select: {
                id: true,
                full_name: true,
                email: true,
                role: true,
                is_active: true,
                created_at: true,
                updated_at: true,
            },
            order: { created_at: 'DESC' },
            skip: (safePage - 1) * safeLimit,
            take: safeLimit,
        });
        return {
            data: users,
            pagination: {
                total,
                page: safePage,
                limit: safeLimit,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    }
    async getUserDetails(id) {
        const user = await this.findById(id);
        return {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            created_at: user.created_at,
            updated_at: user.updated_at,
        };
    }
    async updateProfile(id, dto) {
        const user = await this.findById(id);
        if (dto.email && dto.email !== user.email) {
            const existingUser = await this.userRepository.findOne({
                where: { email: dto.email },
            });
            if (existingUser) {
                throw new common_1.ConflictException('Email already registered');
            }
        }
        Object.assign(user, dto);
        const updatedUser = await this.userRepository.save(user);
        return this.getUserDetails(updatedUser.id);
    }
    async updateRole(id, dto) {
        await this.dataSource.transaction(async (manager) => {
            const activeAdmins = await manager
                .createQueryBuilder(user_entity_1.User, 'user')
                .where('user.role = :role', {
                role: user_role_enum_1.UserRole.ADMIN,
            })
                .andWhere('user.is_active = :active', {
                active: true,
            })
                .setLock('pessimistic_write')
                .getMany();
            const user = await manager
                .createQueryBuilder(user_entity_1.User, 'user')
                .where('user.id = :id', { id })
                .setLock('pessimistic_write')
                .getOne();
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            if (user.role === user_role_enum_1.UserRole.ADMIN &&
                user.is_active &&
                dto.role !== user_role_enum_1.UserRole.ADMIN &&
                activeAdmins.length <= 1) {
                throw new common_1.BadRequestException('Cannot remove the last active administrator');
            }
            if (user.role === user_role_enum_1.UserRole.INSTRUCTOR &&
                dto.role !== user_role_enum_1.UserRole.INSTRUCTOR) {
                const owned = await manager.count(course_entity_1.Course, {
                    where: { instructor_id: id, status: (0, typeorm_1.Not)(course_status_enum_1.CourseStatus.ARCHIVED) },
                });
                if (owned)
                    throw new common_1.BadRequestException('Transfer or archive this instructor’s courses before changing their role');
            }
            user.role = dto.role;
            await manager.save(user_entity_1.User, user);
        });
        return this.getUserDetails(id);
    }
    async updateStatus(id, dto, actingAdminId) {
        await this.dataSource.transaction(async (manager) => {
            const activeAdmins = await manager
                .createQueryBuilder(user_entity_1.User, 'user')
                .where('user.role = :role', {
                role: user_role_enum_1.UserRole.ADMIN,
            })
                .andWhere('user.is_active = :active', {
                active: true,
            })
                .setLock('pessimistic_write')
                .getMany();
            const user = await manager
                .createQueryBuilder(user_entity_1.User, 'user')
                .where('user.id = :id', { id })
                .setLock('pessimistic_write')
                .getOne();
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            if (user.id === actingAdminId && !dto.is_active) {
                throw new common_1.BadRequestException('You cannot deactivate your own account');
            }
            if (user.role === user_role_enum_1.UserRole.ADMIN &&
                user.is_active &&
                !dto.is_active &&
                activeAdmins.length <= 1) {
                throw new common_1.BadRequestException('Cannot deactivate the last active administrator');
            }
            if (user.role === user_role_enum_1.UserRole.INSTRUCTOR && !dto.is_active) {
                const owned = await manager.count(course_entity_1.Course, {
                    where: { instructor_id: id, status: (0, typeorm_1.Not)(course_status_enum_1.CourseStatus.ARCHIVED) },
                });
                if (owned)
                    throw new common_1.BadRequestException('Transfer or archive this instructor’s courses before deactivating them');
            }
            if (user.is_active && !dto.is_active) {
                user.token_version = (user.token_version ?? 0) + 1;
            }
            user.is_active = dto.is_active;
            await manager.save(user_entity_1.User, user);
        });
        return this.getUserDetails(id);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_3.Repository,
        typeorm_3.DataSource])
], UsersService);
//# sourceMappingURL=users.service.js.map