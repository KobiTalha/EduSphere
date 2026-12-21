import { UsersService } from './users.service';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getMyProfile(userId: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateMyProfile(userId: string, dto: UpdateProfileDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    getAllUsers(page?: string, limit?: string): Promise<{
        data: import("./user.entity").User[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    getUserDetails(id: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateUserRole(id: string, dto: UpdateUserRoleDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateUserStatus(id: string, dto: UpdateUserStatusDto, adminId: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
}
