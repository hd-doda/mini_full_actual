import { PrismaService } from '../prisma/prisma.service';
export declare class SalesService {
    private prisma;
    constructor(prisma: PrismaService);
    processSale(data: {
        userId: string;
        customerId?: string;
        items: {
            productId: string;
            quantity: number;
        }[];
    }): Promise<{
        items: {
            id: string;
            price: number;
            quantity: number;
            subtotal: number;
            product_id: string;
            sale_id: string;
        }[];
    } & {
        id: string;
        created_at: Date;
        total_amount: number;
        user_id: string | null;
        customer_id: string | null;
    }>;
    findAll(): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
        } | null;
        customer: {
            id: string;
            email: string | null;
            name: string;
            created_at: Date;
            updated_at: Date;
            phone: string;
            loyalty_points: number;
        } | null;
        items: ({
            product: {
                id: string;
                name: string;
                created_at: Date;
                category: string;
                price: number;
                stock: number;
                image: string | null;
            };
        } & {
            id: string;
            price: number;
            quantity: number;
            subtotal: number;
            product_id: string;
            sale_id: string;
        })[];
    } & {
        id: string;
        created_at: Date;
        total_amount: number;
        user_id: string | null;
        customer_id: string | null;
    })[]>;
    findByUser(userId: string): Promise<({
        items: {
            id: string;
            price: number;
            quantity: number;
            subtotal: number;
            product_id: string;
            sale_id: string;
        }[];
    } & {
        id: string;
        created_at: Date;
        total_amount: number;
        user_id: string | null;
        customer_id: string | null;
    })[]>;
}
