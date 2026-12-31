import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { JwtPayload } from '../auth/auth.types';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

@Controller('files')
export class FilesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  @Get('cover/:productId')
  async cover(@Param('productId') productId: string, @Res() res: Response) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product?.coverKey) throw new NotFoundException('Cover nahi hai');
    const file = await this.storage.stream(product.coverKey);
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    file.stream.pipe(res);
  }

  @Get('demo/:productId')
  async demo(@Param('productId') productId: string, @Res() res: Response) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product?.demoPdfKey) throw new NotFoundException('Demo PDF abhi upload nahi hui');
    const file = await this.storage.stream(product.demoPdfKey);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${product.productCode}-demo.pdf"`);
    res.setHeader('Cache-Control', 'public, max-age=300');
    file.stream.pipe(res);
  }

  @UseGuards(JwtAuthGuard)
  @Get('download/:productId')
  async download(
    @CurrentUser() user: JwtPayload,
    @Param('productId') productId: string,
    @Res() res: Response,
  ) {
    const entitlement = await this.prisma.entitlement.findFirst({
      where: { userId: user.sub, productId },
      orderBy: { createdAt: 'desc' },
      include: { product: true },
    });
    if (!entitlement) throw new NotFoundException('Ye PDF aapki kharidi hui list me nahi hai');
    if (entitlement.expiresAt < new Date()) throw new BadRequestException('Download expiry khatam ho gayi');
    if (entitlement.downloadsLeft < 1) throw new BadRequestException('Download limit khatam ho gayi');
    if (!entitlement.product.fullPdfKey) throw new NotFoundException('Full PDF abhi available nahi hai');
    await this.prisma.entitlement.update({
      where: { id: entitlement.id },
      data: { downloadsLeft: { decrement: 1 } },
    });
    const file = await this.storage.stream(entitlement.product.fullPdfKey);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${entitlement.product.productCode}.pdf"`,
    );
    res.setHeader('Cache-Control', 'private, no-store');
    file.stream.pipe(res);
  }
}
