import { DashboardsService } from './dashboards.service';
export declare class DashboardsController {
    private readonly dashboardsService;
    constructor(dashboardsService: DashboardsService);
    getAdminDash(): Promise<{
        revenue: number;
        topProducts: {
            name: string | undefined;
            quantity: number | null;
        }[];
        topCategories: {
            name: string;
            quantity: number;
        }[];
        employeePerformance: {
            name: string;
            totalSales: number;
        }[];
        trendData: {
            weekly: {
                name: string;
                value: number;
            }[];
            monthly: {
                name: string;
                value: number;
            }[];
        };
    }>;
    getSalesDash(req: any): Promise<{
        dailyRevenue: number;
        monthlyRevenue: number;
        customersServedToday: number;
        salesData: {
            name: string;
            sales: number;
        }[];
        recentTransactions: {
            id: string;
            amount: number;
            date: Date;
            customer: string;
        }[];
    }>;
}
