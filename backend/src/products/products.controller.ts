import {
  Controller,
  Get,
  Param,
  Query,
  ParseIntPipe,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProductsService } from './products.service';
import { SubscriptionGuard } from '../auth/guards/subscription.guard';

const bypassProductsAuth = process.env.BYPASS_AUTH === 'true';
const productsGuards = bypassProductsAuth
  ? []
  : [AuthGuard('jwt'), SubscriptionGuard];

@Controller('products')
@UseGuards(...productsGuards)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('search') search?: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    const p = page ? parseInt(page, 10) : 1;
    const ps = pageSize ? Math.min(parseInt(pageSize, 10) || 24, 48) : 24;
    const onlyActive = activeOnly === 'true' || activeOnly === '1';
    return this.productsService.findAll(p, ps, search, onlyActive);
  }

  @Get(':id')
  async one(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productsService.findOne(id);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }
}
