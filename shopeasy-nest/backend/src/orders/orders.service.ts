import { BadRequestException, Injectable } from '@nestjs/common';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OrdersService {
  private orders = [];
  private nextId = 1;

  constructor(private readonly productsService: ProductsService) {}

  findAll() {
    return this.orders;
  }

  create(orderData: any) {
    const { customerName, address, phone, paymentMethod, items } = orderData;

    if (!customerName || !address || !phone || !paymentMethod) {
      throw new BadRequestException('Please provide all customer and delivery details');
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('Your order must contain at least one product');
    }

    // Get product prices from the backend instead of trusting prices from the browser.
    const orderItems = items.map((item) => {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new BadRequestException('Product quantity must be at least 1');
      }

      const product = this.productsService.findOne(productId);
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        itemTotal: Number((product.price * quantity).toFixed(2)),
      };
    });

    const total = Number(
      orderItems.reduce((sum, item) => sum + item.itemTotal, 0).toFixed(2),
    );

    const newOrder = {
      id: this.nextId++,
      customerName,
      address,
      phone,
      paymentMethod,
      items: orderItems,
      total,
      date: new Date().toISOString(),
    };

    this.orders.push(newOrder);
    return newOrder;
  }
}
