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
exports.AuditLogsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const audit_log_entity_1 = require("./audit-log.entity");
let AuditLogsService = class AuditLogsService {
    auditLogRepository;
    constructor(auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }
    async findAll(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        this.validateDateRange(query);
        const queryBuilder = this.auditLogRepository
            .createQueryBuilder('audit')
            .select([
            'audit.id',
            'audit.user_id',
            'audit.action',
            'audit.entity_type',
            'audit.entity_id',
            'audit.details',
            'audit.old_value',
            'audit.new_value',
            'audit.ip_address',
            'audit.created_at',
        ]);
        this.applyFilters(queryBuilder, query);
        const [logs, total] = await queryBuilder
            .orderBy('audit.created_at', 'DESC')
            .addOrderBy('audit.id', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();
        return {
            data: logs,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const log = await this.auditLogRepository.findOne({
            where: { id },
            select: {
                id: true,
                user_id: true,
                action: true,
                entity_type: true,
                entity_id: true,
                details: true,
                old_value: true,
                new_value: true,
                ip_address: true,
                created_at: true,
            },
        });
        if (!log) {
            throw new common_1.NotFoundException('Audit log not found');
        }
        return log;
    }
    applyFilters(qb, query) {
        if (query.user_id) {
            qb.andWhere('audit.user_id = :userId', {
                userId: query.user_id,
            });
        }
        if (query.action) {
            qb.andWhere('LOWER(audit.action) = LOWER(:action)', {
                action: query.action,
            });
        }
        if (query.entity_type) {
            qb.andWhere('LOWER(audit.entity_type) = LOWER(:entityType)', { entityType: query.entity_type });
        }
        if (query.start_date) {
            qb.andWhere('audit.created_at >= :startDate', {
                startDate: new Date(query.start_date),
            });
        }
        if (query.end_date) {
            qb.andWhere('audit.created_at <= :endDate', {
                endDate: new Date(query.end_date),
            });
        }
    }
    validateDateRange(query) {
        if (query.start_date && query.end_date) {
            const start = new Date(query.start_date);
            const end = new Date(query.end_date);
            if (start > end) {
                throw new common_1.BadRequestException('start_date cannot be later than end_date');
            }
        }
    }
};
exports.AuditLogsService = AuditLogsService;
exports.AuditLogsService = AuditLogsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(audit_log_entity_1.AuditLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AuditLogsService);
//# sourceMappingURL=audit-logs.service.js.map