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
exports.SalesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SalesService = class SalesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async processSale(data) {
        return this.prisma.$transaction(async (tx) => {
            let totalAmount = 0;
            const saleItemsToCreate = [];
            for (const item of data.items) {
                const product = await tx.products.findUnique({ where: { id: item.productId } });
                if (!product) {
                    throw new common_1.BadRequestException(`Product ${item.productId} not found`);
                }
                if (product.stock < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for product ${product.name}`);
                }
                await tx.products.update({
                    where: { id: product.id },
                    data: { stock: product.stock - item.quantity },
                });
                const subtotal = product.price * item.quantity;
                totalAmount += subtotal;
                saleItemsToCreate.push({
                    product_id: product.id,
                    quantity: item.quantity,
                    price: product.price,
                    subtotal,
                });
            }
            let discountAmount = 0;
            let pointsToDeduct = 0;
            if (data.customerId) {
                const customer = await tx.customers.findUnique({
                    where: { id: data.customerId }
                });
                if (customer && customer.loyalty_points >= 100) {
                    discountAmount = totalAmount * 0.10;
                    pointsToDeduct = 100;
                    totalAmount = totalAmount - discountAmount;
                }
            }
            const newSale = await tx.sales.create({
                data: {
                    user_id: data.userId,
                    customer_id: data.customerId || null,
                    total_amount: totalAmount,
                    items: {
                        create: saleItemsToCreate,
                    },
                },
                include: { items: true },
            });
            if (data.customerId) {
                const points = Math.floor(totalAmount / 10);
                await tx.customers.update({
                    where: { id: data.customerId },
                    data: { loyalty_points: { increment: points - pointsToDeduct } },
                });
            }
            return newSale;
        });
    }
    async findAll() {
        return this.prisma.sales.findMany({
            include: {
                items: { include: { product: true } },
                user: { select: { id: true, name: true, email: true } },
                customer: true,
            },
            orderBy: { created_at: 'desc' },
        });
    }
    async findByUser(userId) {
        return this.prisma.sales.findMany({
            where: { user_id: userId },
            include: { items: true },
        });
    }
};
exports.SalesService = SalesService;
exports.SalesService = SalesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SalesService);
//# sourceMappingURL=sales.service.js.map