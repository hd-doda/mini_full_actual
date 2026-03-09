import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardsService {
    constructor(private prisma: PrismaService) { }

    async getAdminDashboard() {
        const totalRevenue = await this.prisma.sales.aggregate({
            _sum: { total_amount: true },
        });

        const topProducts = await this.prisma.sale_items.groupBy({
            by: ['product_id'],
            _sum: { quantity: true },
            orderBy: { _sum: { quantity: 'desc' } },
            take: 5,
        });

        const enrichedTopProducts = await Promise.all(
            topProducts.map(async (tp) => {
                const product = await this.prisma.products.findUnique({ where: { id: tp.product_id } });
                return { name: product?.name, quantity: tp._sum.quantity };
            })
        );

        const employeePerformance = await this.prisma.users.findMany({
            where: { role: 'SALES' },
            select: {
                id: true,
                name: true,
                email: true,
                sales: {
                    select: { total_amount: true },
                },
            },
        });

        const performance = employeePerformance.map(emp => ({
            name: emp.name,
            totalSales: emp.sales.reduce((sum, sale) => sum + sale.total_amount, 0),
        })).sort((a, b) => b.totalSales - a.totalSales);

        // Trend data logic (weekly and monthly)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Weekly logic (Last 7 Days)
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6);

        const rawSales7Days = await this.prisma.sales.findMany({
            where: { created_at: { gte: sevenDaysAgo } },
            select: { total_amount: true, created_at: true },
        });

        const weeklyTrendData = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(sevenDaysAgo);
            d.setDate(sevenDaysAgo.getDate() + i);
            const dateStr = d.toLocaleDateString('en-US', { weekday: 'short' });

            const dailySum = rawSales7Days
                .filter(s => new Date(s.created_at).toDateString() === d.toDateString())
                .reduce((sum, s) => sum + s.total_amount, 0);

            weeklyTrendData.push({ name: dateStr, value: dailySum });
        }

        // Monthly logic (Last 30 Days aggregated by weeks)
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 30);

        const rawSales30Days = await this.prisma.sales.findMany({
            where: { created_at: { gte: thirtyDaysAgo } },
            select: { total_amount: true, created_at: true },
        });

        const monthlyTrendData = [];
        for (let i = 0; i < 4; i++) {
            const startD = new Date(thirtyDaysAgo);
            startD.setDate(thirtyDaysAgo.getDate() + (i * 7));
            const endD = new Date(thirtyDaysAgo);
            endD.setDate(thirtyDaysAgo.getDate() + ((i + 1) * 7) - 1);

            const weeklySum = rawSales30Days
                .filter(s => {
                    const sd = new Date(s.created_at);
                    return sd >= startD && sd <= endD;
                })
                .reduce((sum, s) => sum + s.total_amount, 0);

            monthlyTrendData.push({ name: `Week ${i + 1}`, value: weeklySum });
        }

        // Top categories logic (grouping top products into categories)
        // Since prisma group by doesn't easily support joins to categories, we fetch all sales items and categories
        const allSaleItems = await this.prisma.sale_items.findMany({
            include: { product: { select: { category: true } } }
        });

        const categoryMap = new Map<string, number>();
        allSaleItems.forEach(item => {
            const cat = item.product.category;
            categoryMap.set(cat, (categoryMap.get(cat) || 0) + item.quantity);
        });

        const topCategories = Array.from(categoryMap.entries())
            .map(([name, quantity]) => ({ name, quantity }))
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

        return {
            revenue: totalRevenue._sum.total_amount || 0,
            topProducts: enrichedTopProducts, // Keeping this for the metric card
            topCategories: topCategories,     // For the chart
            employeePerformance: performance,
            trendData: {
                weekly: weeklyTrendData,
                monthly: monthlyTrendData,
            }
        };
    }

    async getSalesDashboard(userId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dailySales = await this.prisma.sales.aggregate({
            where: {
                user_id: userId,
                created_at: { gte: today },
            },
            _sum: { total_amount: true },
        });

        const monthlySales = await this.prisma.sales.aggregate({
            where: {
                user_id: userId,
                created_at: {
                    gte: new Date(today.getFullYear(), today.getMonth(), 1),
                },
            },
            _sum: { total_amount: true },
        });

        // Customers served today
        const customersServedToday = await this.prisma.sales.count({
            where: {
                user_id: userId,
                created_at: { gte: today },
            },
        });

        // Last 7 days chart data
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 6);

        const rawSales7Days = await this.prisma.sales.findMany({
            where: {
                user_id: userId,
                created_at: { gte: sevenDaysAgo },
            },
            select: { total_amount: true, created_at: true },
        });

        const salesData = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(sevenDaysAgo);
            d.setDate(sevenDaysAgo.getDate() + i);
            const dateStr = d.toLocaleDateString('en-US', { weekday: 'short' });

            const dailySum = rawSales7Days
                .filter(s => new Date(s.created_at).toDateString() === d.toDateString())
                .reduce((sum, s) => sum + s.total_amount, 0);

            salesData.push({ name: dateStr, sales: dailySum });
        }

        // Recent transactions
        const recentTransactions = await this.prisma.sales.findMany({
            where: { user_id: userId },
            orderBy: { created_at: 'desc' },
            take: 5,
            include: { customer: { select: { name: true } } },
        });

        return {
            dailyRevenue: dailySales._sum.total_amount || 0,
            monthlyRevenue: monthlySales._sum.total_amount || 0,
            customersServedToday,
            salesData,
            recentTransactions: recentTransactions.map((tx) => ({
                id: tx.id,
                amount: tx.total_amount,
                date: tx.created_at,
                customer: tx.customer?.name || 'Walk-in',
            })),
        };
    }
}
