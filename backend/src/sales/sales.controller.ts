import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common';
import { SalesService } from './sales.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('sales')
@UseGuards(AuthGuard('jwt'))
export class SalesController {
    constructor(private readonly salesService: SalesService) { }

    @Post()
    create(@Body() body: any, @Request() req: any) {
        return this.salesService.processSale({
            userId: req.user.userId,
            customerId: body.customerId,
            items: body.items,
        });
    }

    @Get()
    findAll() {
        return this.salesService.findAll();
    }

    @Get('my-sales')
    findMySales(@Request() req: any) {
        return this.salesService.findByUser(req.user.userId);
    }
}
