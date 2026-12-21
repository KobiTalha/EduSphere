import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
}
