import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { ProductFormat, ProductMedium } from '@prisma/client';
import { CatalogService } from './catalog.service';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('exams')
  @Header('Cache-Control', 'public, max-age=30, stale-while-revalidate=120')
  exams() {
    return this.catalog.exams();
  }

  @Get('featured')
  featured() {
    return this.catalog.featured();
  }

  @Get('settings')
  settings() {
    return this.catalog.publicSettings();
  }

  @Get('exams/:slug')
  exam(@Param('slug') slug: string) {
    return this.catalog.examTree(slug);
  }

  @Get('products')
  @Header('Cache-Control', 'public, max-age=20, stale-while-revalidate=60')
  products(
    @Query('exam') examSlug: string,
    @Query('format') format: ProductFormat,
    @Query('medium') medium: ProductMedium,
    @Query('subjectId') subjectId?: string,
    @Query('groupId') groupId?: string,
  ) {
    return this.catalog.products({ examSlug, format, medium, subjectId, groupId });
  }

  @Get('search')
  search(@Query('q') q = '') {
    return this.catalog.search(q);
  }

  @Get('products/:id')
  product(@Param('id') id: string) {
    return this.catalog.productById(id);
  }
}
