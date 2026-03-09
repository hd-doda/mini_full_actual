import { SalesService } from './sales.service';
export declare class SalesController {
    private readonly salesService;
    constructor(salesService: SalesService);
    create(body: any, req: any): Promise<{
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
    findMySales(req: any): Promise<({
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
