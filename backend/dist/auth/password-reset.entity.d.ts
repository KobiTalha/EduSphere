import { User } from '../users/user.entity';
export declare class PasswordReset {
    user_id: string;
    token_hash: string;
    expires_at: Date;
    user: User;
}
