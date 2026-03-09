import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardsService {
    private prisma;
    constructor(prisma: PrismaService);
    getAdminDashboard(): Promise<{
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
    getSalesDashboard(userId: string): Promise<{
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
