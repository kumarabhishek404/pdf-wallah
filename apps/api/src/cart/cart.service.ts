import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogService } from '../catalog/catalog.service';

@Injectable()
export class CartService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
  ) {}

  async get(userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { product: { include: { exam: true, subject: { include: { group: true } } } } },
    });
    return items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product: this.catalog.toPublic(item.product),
    }));
  }

  async add(userId: string, productId: string, quantity = 1) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, visible: true } });
    if (!product) throw new NotFoundException('Product nahi mila');
    if (product.pricePaise == null) {
      throw new BadRequestException('Is product ki price abhi set nahi hui. WhatsApp par poochho.');
    }
    if (product.format === 'PDF') quantity = 1;
    if (product.format === 'PHYSICAL' && product.stock != null && product.stock < quantity) {
      throw new BadRequestException('Itni copies stock me nahi hain');
    }
    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity },
      create: { userId, productId, quantity },
    });
    return this.get(userId);
  }

  async update(userId: string, itemId: string, quantity: number) {
    const item = await this.prisma.cartItem.findFirst({
      where: { id: itemId, userId },
      include: { product: true },
    });
    if (!item) throw new NotFoundException('Cart item nahi mila');
    if (quantity < 1) {
      await this.prisma.cartItem.delete({ where: { id: itemId } });
    } else {
      if (item.product.format === 'PDF') quantity = 1;
      if (item.product.format === 'PHYSICAL' && item.product.stock != null && item.product.stock < quantity) {
        throw new BadRequestException('Itni copies stock me nahi hain');
      }
      await this.prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
    }
    return this.get(userId);
  }

  async remove(userId: string, itemId: string) {
    await this.prisma.cartItem.deleteMany({ where: { id: itemId, userId } });
    return this.get(userId);
  }
}
