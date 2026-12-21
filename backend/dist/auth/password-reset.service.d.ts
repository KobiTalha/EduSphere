import { DataSource } from 'typeorm';
import { MailService } from '../mail/mail.service';
export declare class PasswordResetService {
    private readonly dataSource;
    private readonly mail;
    private readonly logger;
    constructor(dataSource: DataSource, mail: MailService);
    request(email: string): Promise<{
        message: string;
    }>;
    reset(token: string, password: string): Promise<{
        message: string;
    }>;
    private hash;
    private invalidToken;
}
