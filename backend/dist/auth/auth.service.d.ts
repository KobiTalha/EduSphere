import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { NotificationsService } from '../notifications/notifications.service';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly notificationsService;
    constructor(usersService: UsersService, jwtService: JwtService, notificationsService: NotificationsService);
    register(registerDto: RegisterDto): Promise<{
        message: string;
        access_token: string;
        user: {
            id: string;
            full_name: string;
            email: string;
            role: import("../common/enums/user-role.enum").UserRole;
        };
    }>;
    login(loginDto: LoginDto): Promise<{
        message: string;
        access_token: string;
        user: {
            id: string;
            full_name: string;
            email: string;
            role: import("../common/enums/user-role.enum").UserRole;
        };
    }>;
    private generateToken;
    hashPassword(password: string): Promise<string>;
}
