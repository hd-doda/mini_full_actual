import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
    constructor(private prisma: PrismaService) { }

    async create(data: { name: string; category: string; price: number; stock: number; image?: string }) {
        return this.prisma.products.create({ data });
    }

    async findAll() {
        return this.prisma.products.findMany({
            orderBy: { created_at: 'desc' },
        });
    }

    async findOne(id: string) {
        const product = await this.prisma.products.findUnique({ where: { id } });
        if (!product) throw new NotFoundException('Product not found');
        return product;
    }

    async update(id: string, data: Partial<{ name: string; category: string; price: number; stock: number; image: string }>) {
        return this.prisma.products.update({
            where: { id },
            data,
        });
    }

    async remove(id: string) {
        return this.prisma.products.delete({ where: { id } });
    }

    async getLowStock(threshold: number = 5) {
        return this.prisma.products.findMany({
            where: { stock: { lt: threshold } },
        });
    }
}
