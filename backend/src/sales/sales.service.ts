import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SalesService {
    constructor(private prisma: PrismaService) { }

    async processSale(data: { userId: string; customerId?: string; items: { productId: string; quantity: number }[] }) {
        return this.prisma.$transaction(async (tx) => {
            let totalAmount = 0;
            const saleItemsToCreate = [];

            for (const item of data.items) {
                const product = await tx.products.findUnique({ where: { id: item.productId } });
                if (!product) {
                    throw new BadRequestException(`Product ${item.productId} not found`);
                }
                if (product.stock < item.quantity) {
                    throw new BadRequestException(`Insufficient stock for product ${product.name}`);
                }

                // Reduce stock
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
                // give points (1 point for every 10 dollars)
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

    async findByUser(userId: string) {
        return this.prisma.sales.findMany({
            where: { user_id: userId },
            include: { items: true },
        });
    }
}
