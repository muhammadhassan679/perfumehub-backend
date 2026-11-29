import { Controller, Get, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number) {
    return this.productsService.findOne(id);
  }
}
