import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductFormat, ProductKind, ProductMedium } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async exams() {
    const cached = await this.redis.getJson('catalog:exams');
    if (cached) return cached;
    const exams = await this.prisma.exam.findMany({
      where: { visible: true },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        slug: true,
        name: true,
        code: true,
        seoTitle: true,
        seoDescription: true,
      },
    });
    await this.redis.setJson('catalog:exams', exams, 60);
    return exams;
  }

  async examTree(slug: string) {
    const cacheKey = `catalog:exam:${slug}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;
    const exam = await this.prisma.exam.findFirst({
      where: { slug, visible: true },
      include: {
        groups: { where: { visible: true }, orderBy: { sortOrder: 'asc' } },
        subjects: { where: { visible: true }, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!exam) throw new NotFoundException('Exam nahi mila');
    const tree = {
      id: exam.id,
      slug: exam.slug,
      name: exam.name,
      code: exam.code,
      seoTitle: exam.seoTitle,
      seoDescription: exam.seoDescription,
      groups: exam.groups.map((g) => ({ id: g.id, slug: g.slug, name: g.name })),
      subjects: exam.subjects.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        groupId: s.groupId,
      })),
    };
    await this.redis.setJson(cacheKey, tree, 60);
    return tree;
  }

  async products(query: {
    examSlug: string;
    format: ProductFormat;
    medium: ProductMedium;
    subjectId?: string;
    groupId?: string;
  }) {
    const exam = await this.prisma.exam.findFirst({ where: { slug: query.examSlug, visible: true } });
    if (!exam) throw new NotFoundException('Exam nahi mila');
    const subjects = await this.prisma.subject.findMany({
      where: {
        examId: exam.id,
        visible: true,
        ...(query.subjectId ? { id: query.subjectId } : {}),
        ...(query.groupId ? { groupId: query.groupId } : {}),
      },
      orderBy: { sortOrder: 'asc' },
    });
    const subjectId = query.subjectId || subjects[0]?.id;
    if (!subjectId) return [];
    const cacheKey = `catalog:products:${exam.id}:${query.format}:${query.medium}:${subjectId}`;
    const cached = await this.redis.getJson(cacheKey);
    if (cached) return cached;
    const products = await this.prisma.product.findMany({
      where: {
        examId: exam.id,
        subjectId,
        format: query.format,
        medium: query.medium,
        visible: true,
      },
      include: { exam: true, subject: { include: { group: true } } },
      orderBy: { kind: 'asc' },
    });
    const mapped = products.map((p) => this.toPublic(p));
    await this.redis.setJson(cacheKey, mapped, 45);
    return mapped;
  }

  async search(q: string) {
    const term = q.trim();
    if (term.length < 2) return [];
    const products = await this.prisma.product.findMany({
      where: {
        visible: true,
        OR: [
          { title: { contains: term, mode: 'insensitive' } },
          { productCode: { contains: term, mode: 'insensitive' } },
          { exam: { name: { contains: term, mode: 'insensitive' } } },
          { subject: { name: { contains: term, mode: 'insensitive' } } },
        ],
      },
      include: { exam: true, subject: { include: { group: true } } },
      take: 20,
    });
    return products.map((p) => this.toPublic(p));
  }

  async featured() {
    const cached = await this.redis.getJson('catalog:featured');
    if (cached) return cached;
    const products = await this.prisma.product.findMany({
      where: {
        visible: true,
        format: 'PDF',
        OR: [
          { productCode: { startsWith: 'UPSI-' } },
          { productCode: { startsWith: 'TGT-GS-HIN' } },
          { productCode: { startsWith: 'PGT-GS-HIN' } },
          { productCode: { startsWith: 'TGT-CIV-' } },
        ],
      },
      include: { exam: true, subject: { include: { group: true } } },
      orderBy: { title: 'asc' },
      take: 12,
    });
    const mapped = products.map((p) => this.toPublic(p));
    await this.redis.setJson('catalog:featured', mapped, 60);
    return mapped;
  }

  async publicSettings() {
    const rows = await this.prisma.siteSetting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      deliveryPaise: Number(map.deliveryPaise || 0),
      pdfDownloadLimit: Number(map.pdfDownloadLimit || 5),
      pdfExpiryDays: Number(map.pdfExpiryDays || 30),
    };
  }

  async productById(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, visible: true },
      include: { exam: true, subject: { include: { group: true } } },
    });
    if (!product) throw new NotFoundException('Product nahi mila');
    return this.toPublic(product);
  }

  toPublic(p: {
    id: string;
    title: string;
    description: string;
    chips: string[];
    productCode: string;
    pricePaise: number | null;
    stock: number | null;
    kind: ProductKind;
    medium: ProductMedium;
    format: ProductFormat;
    coverKey: string | null;
    demoPdfKey: string | null;
    exam: { name: string; slug: string };
    subject: { id: string; name: string; slug: string; group: { name: string } | null };
  }) {
    return {
      id: p.id,
      title: p.title,
      description: p.description,
      chips: p.chips,
      productCode: p.productCode,
      pricePaise: p.pricePaise,
      stock: p.stock,
      kind: p.kind,
      medium: p.medium,
      format: p.format,
      hasCover: Boolean(p.coverKey),
      hasDemo: Boolean(p.demoPdfKey),
      examName: p.exam.name,
      examSlug: p.exam.slug,
      subjectId: p.subject.id,
      subjectName: p.subject.name,
      subjectSlug: p.subject.slug,
      groupName: p.subject.group?.name || null,
    };
  }

  async invalidate() {
    await this.redis.delPrefix('catalog:');
  }
}
