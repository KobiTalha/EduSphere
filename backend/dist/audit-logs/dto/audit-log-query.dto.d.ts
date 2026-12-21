export declare class AuditLogQueryDto {
    page: number;
    limit: number;
    user_id?: string;
    action?: string;
    entity_type?: string;
    start_date?: string;
    end_date?: string;
}
