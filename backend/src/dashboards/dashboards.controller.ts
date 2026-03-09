import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardsService } from './dashboards.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('dashboards')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardsController {
    constructor(private readonly dashboardsService: DashboardsService) { }

    @Get('admin')
    @Roles(Role.ADMIN)
    getAdminDash() {
        return this.dashboardsService.getAdminDashboard();
    }

    @Get('sales')
    @Roles(Role.SALES)
    getSalesDash(@Request() req: any) {
        return this.dashboardsService.getSalesDashboard(req.user.userId);
    }
}
