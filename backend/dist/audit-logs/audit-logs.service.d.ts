import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';
export declare class AuditLogsService {
    private readonly auditLogRepository;
    constructor(auditLogRepository: Repository<AuditLog>);
    findAll(query: AuditLogQueryDto): Promise<{
        data: AuditLog[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<AuditLog>;
    private applyFilters;
    private validateDateRange;
}
