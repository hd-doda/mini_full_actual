import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CustomersService {
    constructor(private prisma: PrismaService) { }

    async create(data: { name: string; phone: string; email?: string }) {
        return this.prisma.customers.create({ data });
    }

    async findAll() {
        return this.prisma.customers.findMany({
            orderBy: { created_at: 'desc' },
        });
    }

    async findOne(id: string) {
        const customer = await this.prisma.customers.findUnique({ where: { id } });
        if (!customer) throw new NotFoundException('Customer not found');
        return customer;
    }

    async findByPhone(phone: string) {
        return this.prisma.customers.findUnique({ where: { phone } });
    }

    async update(id: string, data: Partial<{ name: string; phone: string; email: string; loyalty_points: number }>) {
        return this.prisma.customers.update({
            where: { id },
            data,
        });
    }

    async remove(id: string) {
        return this.prisma.customers.delete({ where: { id } });
    }
}
