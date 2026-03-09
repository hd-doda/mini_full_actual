import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role, Status } from '@prisma/client';

@Injectable()
export class UsersService implements OnModuleInit {
    constructor(private prisma: PrismaService) { }

    async onModuleInit() {
        await this.seedAdmins();
    }

    private async seedAdmins() {
        const adminPasswords = [
            { email: 'admin1@gmail.com', password: 'admin@1' },
            { email: 'admin2@gmail.com', password: 'admin@2' },
        ];

        for (const admin of adminPasswords) {
            const exists = await this.prisma.users.findUnique({ where: { email: admin.email } });
            if (!exists) {
                const hashedPassword = await bcrypt.hash(admin.password, 10);
                await this.prisma.users.create({
                    data: {
                        name: admin.email.split('@')[0],
                        email: admin.email,
                        password: hashedPassword,
                        role: Role.ADMIN,
                        status: Status.ACTIVE,
                    },
                });
                console.log(`Seeded admin: ${admin.email}`);
            }
        }
    }

    async findAll() {
        return this.prisma.users.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                created_at: true,
            },
        });
    }

    async updateStatus(id: string, status: Status) {
        return this.prisma.users.update({
            where: { id },
            data: { status },
            select: { id: true, email: true, status: true },
        });
    }

    async remove(id: string) {
        return this.prisma.users.delete({ where: { id } });
    }
}
