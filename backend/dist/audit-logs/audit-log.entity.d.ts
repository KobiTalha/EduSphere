import { User } from '../users/user.entity';
export declare class AuditLog {
    id: string;
    user_id: string | null;
    action: string;
    entity_type: string;
    entity_id: string | null;
    details: Record<string, any> | null;
    old_value: Record<string, any> | null;
    new_value: Record<string, any> | null;
    ip_address: string | null;
    created_at: Date;
    user: User;
}
