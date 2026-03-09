"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardsService = class DashboardsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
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
        const enrichedTopProducts = await Promise.all(topProducts.map(async (tp) => {
            const product = await this.prisma.products.findUnique({ where: { id: tp.product_id } });
            return { name: product?.name, quantity: tp._sum.quantity };
        }));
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
        const today = new Date();
        today.setHours(0, 0, 0, 0);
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
        const allSaleItems = await this.prisma.sale_items.findMany({
            include: { product: { select: { category: true } } }
        });
        const categoryMap = new Map();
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
            topProducts: enrichedTopProducts,
            topCategories: topCategories,
            employeePerformance: performance,
            trendData: {
                weekly: weeklyTrendData,
                monthly: monthlyTrendData,
            }
        };
    }
    async getSalesDashboard(userId) {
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
        const customersServedToday = await this.prisma.sales.count({
            where: {
                user_id: userId,
                created_at: { gte: today },
            },
        });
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
};
exports.DashboardsService = DashboardsService;
exports.DashboardsService = DashboardsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardsService);
//# sourceMappingURL=dashboards.service.js.map