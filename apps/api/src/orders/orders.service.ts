import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Razorpay from 'razorpay';
import { PrismaService } from '../prisma/prisma.service';

export class CheckoutInput {
  name!: string;
  whatsapp!: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  examNote?: string;
  confirmUnderstood!: boolean;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private razorpay() {
    const key_id = this.config.get<string>('RAZORPAY_KEY_ID');
    const key_secret = this.config.get<string>('RAZORPAY_KEY_SECRET');
    if (!key_id || !key_secret) return null;
    return new Razorpay({ key_id, key_secret });
  }

  async checkout(userId: string, input: CheckoutInput) {
    if (!input.confirmUnderstood) {
      throw new BadRequestException('Pehle confirm karo ki PDF aur Physical Book alag hain.');
    }
    const cart = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });
    if (!cart.length) throw new BadRequestException('Cart khaali hai');

    const hasPhysical = cart.some((i) => i.product.format === 'PHYSICAL');
    if (hasPhysical) {
      if (!input.addressLine || !input.pinCode || !/^\d{6}$/.test(input.pinCode)) {
        throw new BadRequestException('Physical book ke liye poora address aur 6 digit PIN zaroori hai');
      }
    }

    let amount = 0;
    for (const item of cart) {
      if (item.product.pricePaise == null) {
        throw new BadRequestException(`${item.product.title} ki price abhi set nahi hui`);
      }
      if (item.product.format === 'PHYSICAL' && item.product.stock != null && item.product.stock < item.quantity) {
        throw new BadRequestException(`${item.product.title} ka stock kam hai`);
      }
      amount += item.product.pricePaise * item.quantity;
    }

    const deliverySetting = await this.prisma.siteSetting.findUnique({ where: { key: 'deliveryPaise' } });
    const deliveryPaise = hasPhysical ? Number(deliverySetting?.value || 0) : 0;
    const total = amount + deliveryPaise;

    const order = await this.prisma.order.create({
      data: {
        userId,
        amountPaise: total,
        deliveryPaise,
        name: input.name,
        whatsapp: input.whatsapp,
        phone: input.phone || input.whatsapp,
        addressLine: input.addressLine,
        city: input.city,
        state: input.state,
        pinCode: input.pinCode,
        examNote: input.examNote,
        fulfillment: hasPhysical ? 'PENDING' : 'NOT_REQUIRED',
        items: {
          create: cart.map((item) => ({
            productId: item.productId,
            title: item.product.title,
            productCode: item.product.productCode,
            format: item.product.format,
            medium: item.product.medium,
            kind: item.product.kind,
            quantity: item.quantity,
            unitPaise: item.product.pricePaise!,
          })),
        },
      },
      include: { items: true },
    });

    const rzp = this.razorpay();
    if (!rzp) {
      return {
        orderId: order.id,
        amountPaise: total,
        deliveryPaise,
        mock: true,
        message: 'Razorpay keys nahi hain. Local mock payment use karo.',
      };
    }

    const rpOrder = await rzp.orders.create({
      amount: total,
      currency: 'INR',
      receipt: order.id.replace(/-/g, '').slice(0, 40),
      notes: { orderId: order.id },
    });
    await this.prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: rpOrder.id },
    });
    return {
      orderId: order.id,
      amountPaise: total,
      deliveryPaise,
      mock: false,
      razorpayOrderId: rpOrder.id,
      razorpayKeyId: this.config.get('RAZORPAY_KEY_ID'),
    };
  }

  async myOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true, entitlements: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMine(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true, entitlements: true },
    });
    if (!order) throw new NotFoundException('Order nahi mila');
    return order;
  }
}
