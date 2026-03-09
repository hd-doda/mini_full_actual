import { PrismaService } from '../prisma/prisma.service';
export declare class CustomersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        name: string;
        phone: string;
        email?: string;
    }): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }>;
    findAll(): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }>;
    findByPhone(phone: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    } | null>;
    update(id: string, data: Partial<{
        name: string;
        phone: string;
        email: string;
        loyalty_points: number;
    }>): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }>;
    remove(id: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }>;
}
