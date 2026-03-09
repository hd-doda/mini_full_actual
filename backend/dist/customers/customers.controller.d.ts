import { CustomersService } from './customers.service';
export declare class CustomersController {
    private readonly customersService;
    constructor(customersService: CustomersService);
    create(createCustomerDto: any): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    }>;
    findAll(phone?: string): Promise<{
        id: string;
        email: string | null;
        name: string;
        created_at: Date;
        updated_at: Date;
        phone: string;
        loyalty_points: number;
    } | null> | Promise<{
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
    update(id: string, updateCustomerDto: any): Promise<{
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
