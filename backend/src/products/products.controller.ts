import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('products')
@UseGuards(AuthGuard('jwt')) // All users can access below basic routes, but specific roles for edits
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @Post()
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    create(@Body() createProductDto: any) {
        return this.productsService.create({
            name: createProductDto.name,
            category: createProductDto.category,
            price: parseFloat(createProductDto.price),
            stock: parseInt(createProductDto.stock, 10),
            image: createProductDto.image,
        });
    }

    @Get()
    findAll() {
        return this.productsService.findAll();
    }

    @Get('low-stock')
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    getLowStock(@Query('threshold') threshold?: string) {
        return this.productsService.getLowStock(threshold ? parseInt(threshold, 10) : 5);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.productsService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    update(@Param('id') id: string, @Body() updateProductDto: any) {
        if (updateProductDto.price) updateProductDto.price = parseFloat(updateProductDto.price);
        if (updateProductDto.stock) updateProductDto.stock = parseInt(updateProductDto.stock, 10);
        return this.productsService.update(id, updateProductDto);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    remove(@Param('id') id: string) {
        return this.productsService.remove(id);
    }
}
