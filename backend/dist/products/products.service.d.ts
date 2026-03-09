import { PrismaService } from '../prisma/prisma.service';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        name: string;
        category: string;
        price: number;
        stock: number;
        image?: string;
    }): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }>;
    findAll(): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }>;
    update(id: string, data: Partial<{
        name: string;
        category: string;
        price: number;
        stock: number;
        image: string;
    }>): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }>;
    getLowStock(threshold?: number): Promise<{
        id: string;
        name: string;
        created_at: Date;
        category: string;
        price: number;
        stock: number;
        image: string | null;
    }[]>;
}
