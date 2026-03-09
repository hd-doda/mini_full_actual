import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: any): Promise<{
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
    getLowStock(threshold?: string): Promise<{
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
    update(id: string, updateProductDto: any): Promise<{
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
}
