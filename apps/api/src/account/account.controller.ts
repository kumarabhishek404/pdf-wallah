import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { JwtPayload } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';

@UseGuards(JwtAuthGuard)
@Controller('account')
export class AccountController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('library')
  library(@CurrentUser() user: JwtPayload) {
    return this.prisma.entitlement.findMany({
      where: { userId: user.sub },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            productCode: true,
            medium: true,
            format: true,
            kind: true,
          },
        },
        order: { select: { id: true, paidAt: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
