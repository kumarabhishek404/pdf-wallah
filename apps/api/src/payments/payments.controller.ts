import { Body, Controller, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import { Request } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { JwtPayload } from '../auth/auth.types';
import { PaymentsService } from './payments.service';

class VerifyDto {
  @IsString()
  orderId!: string;

  @IsString()
  razorpay_order_id!: string;

  @IsString()
  razorpay_payment_id!: string;

  @IsString()
  razorpay_signature!: string;
}

class MockDto {
  @IsString()
  orderId!: string;
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('verify')
  verify(@CurrentUser() user: JwtPayload, @Body() dto: VerifyDto) {
    return this.payments.verify(user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('mock-complete')
  mock(@CurrentUser() user: JwtPayload, @Body() dto: MockDto) {
    return this.payments.mockComplete(user.sub, dto.orderId);
  }

  @Post('webhook')
  webhook(@Req() req: Request, @Headers('x-razorpay-signature') signature?: string) {
    const raw = (req as Request & { rawBody?: Buffer }).rawBody || Buffer.from(JSON.stringify(req.body || {}));
    return this.payments.webhook(raw, signature);
  }
}
