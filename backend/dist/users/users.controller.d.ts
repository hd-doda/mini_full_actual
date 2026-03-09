import { UsersService } from './users.service';
import { Status } from '@prisma/client';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<{
        id: string;
        email: string;
        name: string;
        role: import(".prisma/client").$Enums.Role;
        status: import(".prisma/client").$Enums.Status;
        created_at: Date;
    }[]>;
    updateStatus(id: string, status: Status): Promise<{
        id: string;
        email: string;
        status: import(".prisma/client").$Enums.Status;
    }>;
    remove(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        password: string;
        role: import(".prisma/client").$Enums.Role;
        status: import(".prisma/client").$Enums.Status;
        created_at: Date;
        updated_at: Date;
    }>;
}
