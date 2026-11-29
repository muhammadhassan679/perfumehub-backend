import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ProductsService {
  // Simple sample data for the store. No database is required for this version.
  private products = [
    { id: 1, name: 'Wireless Headphones', price: 49.99, icon: '🎧' },
    { id: 2, name: 'Smart Watch', price: 79.5, icon: '⌚' },
    { id: 3, name: 'Backpack', price: 34, icon: '🎒' },
    { id: 4, name: 'Sneakers', price: 59.9, icon: '👟' },
    { id: 5, name: 'Sunglasses', price: 19.99, icon: '🕶️' },
    { id: 6, name: 'Coffee Mug', price: 9.5, icon: '☕' },
    { id: 7, name: 'Desk Lamp', price: 24, icon: '💡' },
    { id: 8, name: 'Bluetooth Speaker', price: 39.99, icon: '🔊' },
  ];

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    const product = this.products.find((item) => item.id === id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
