import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private signaturesMatch(expected: string, received: string) {
    const a = Buffer.from(expected);
    const b = Buffer.from(received);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async verify(userId: string, body: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    const order = await this.prisma.order.findFirst({
      where: { id: body.orderId, userId },
      include: { items: true },
    });
    if (!order) throw new BadRequestException('Order nahi mila');
    if (!order.razorpayOrderId || order.razorpayOrderId !== body.razorpay_order_id) {
      throw new BadRequestException('Payment order match nahi hua');
    }
    const secret = this.config.get<string>('RAZORPAY_KEY_SECRET');
    if (!secret) throw new BadRequestException('Payment gateway configure nahi hai');
    const expected = createHmac('sha256', secret)
      .update(`${order.razorpayOrderId}|${body.razorpay_payment_id}`)
      .digest('hex');
    if (!this.signaturesMatch(expected, body.razorpay_signature)) {
      throw new UnauthorizedException('Payment signature invalid');
    }
    return this.fulfill(order.id, body.razorpay_payment_id);
  }

  async mockComplete(userId: string, orderId: string) {
    if (this.config.get('NODE_ENV') === 'production') {
      throw new UnauthorizedException('Mock payment production me band hai');
    }
    if (this.config.get('RAZORPAY_KEY_ID')) {
      throw new BadRequestException('Live Razorpay keys set hain. Mock payment band hai.');
    }
    const order = await this.prisma.order.findFirst({ where: { id: orderId, userId } });
    if (!order) throw new BadRequestException('Order nahi mila');
    return this.fulfill(order.id, `mock_${order.id}`);
  }

  async webhook(rawBody: Buffer, signature?: string) {
    const secret = this.config.get<string>('RAZORPAY_WEBHOOK_SECRET');
    if (!secret || !signature) throw new UnauthorizedException('Webhook secret missing');
    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    if (!this.signaturesMatch(expected, signature)) {
      throw new UnauthorizedException('Webhook signature invalid');
    }
    const event = JSON.parse(rawBody.toString('utf8'));
    const payment = event?.payload?.payment?.entity;
    if (event?.event === 'payment.captured' && payment?.order_id) {
      const order = await this.prisma.order.findUnique({ where: { razorpayOrderId: payment.order_id } });
      if (order) await this.fulfill(order.id, payment.id);
    }
    return { ok: true };
  }

  async fulfill(orderId: string, paymentId: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: { include: { product: true } } },
      });
      if (!order) throw new BadRequestException('Order nahi mila');
      if (order.status === 'PAID') return order;

      const limitSetting = await tx.siteSetting.findUnique({ where: { key: 'pdfDownloadLimit' } });
      const expirySetting = await tx.siteSetting.findUnique({ where: { key: 'pdfExpiryDays' } });
      const downloadsLeft = Number(limitSetting?.value || 5);
      const expiryDays = Number(expirySetting?.value || 30);

      for (const item of order.items) {
        if (item.format === 'PHYSICAL' && item.product.stock != null) {
          if (item.product.stock < item.quantity) {
            throw new BadRequestException('Stock kam pad gaya');
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        if (item.format === 'PDF') {
          await tx.entitlement.create({
            data: {
              userId: order.userId,
              productId: item.productId,
              orderId: order.id,
              downloadsLeft,
              expiresAt: new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000),
            },
          });
        }
      }

      await tx.cartItem.deleteMany({ where: { userId: order.userId } });
      return tx.order.update({
        where: { id: order.id },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          razorpayPaymentId: paymentId,
        },
        include: { items: true, entitlements: true },
      });
    });
  }
}
