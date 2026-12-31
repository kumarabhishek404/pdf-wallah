import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsBoolean, IsOptional, IsString, Length, Matches, ValidateIf } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { JwtPayload } from '../auth/auth.types';
import { OrdersService } from './orders.service';

class CheckoutDto {
  @IsString()
  @Length(2, 80)
  name!: string;

  @IsString()
  whatsapp!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  addressLine?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  state?: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== '' && value != null)
  @Matches(/^\d{6}$/)
  pinCode?: string;

  @IsOptional()
  @IsString()
  examNote?: string;

  @IsBoolean()
  confirmUnderstood!: boolean;
}

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post('checkout')
  checkout(@CurrentUser() user: JwtPayload, @Body() dto: CheckoutDto) {
    return this.orders.checkout(user.sub, dto);
  }

  @Get()
  mine(@CurrentUser() user: JwtPayload) {
    return this.orders.myOrders(user.sub);
  }

  @Get(':id')
  one(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.orders.getMine(user.sub, id);
  }
}
