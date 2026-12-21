import { DataSource, Repository } from 'typeorm';
import { User } from './user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
export declare class UsersService {
    private readonly userRepository;
    private readonly dataSource;
    constructor(userRepository: Repository<User>, dataSource: DataSource);
    create(data: {
        full_name: string;
        email: string;
        password_hash: string;
        role?: UserRole;
    }): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findByEmailWithPassword(email: string): Promise<User | null>;
    findById(id: string): Promise<User>;
    getAllUsers(page?: number, limit?: number): Promise<{
        data: User[];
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
    updateProfile(id: string, dto: UpdateProfileDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateRole(id: string, dto: UpdateUserRoleDto): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
    updateStatus(id: string, dto: UpdateUserStatusDto, actingAdminId: string): Promise<{
        id: string;
        full_name: string;
        email: string;
        role: UserRole;
        is_active: boolean;
        created_at: Date;
        updated_at: Date;
    }>;
}
