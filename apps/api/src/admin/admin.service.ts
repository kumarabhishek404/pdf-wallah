import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductFormat, ProductKind, ProductMedium } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogService } from '../catalog/catalog.service';
import { StorageService } from '../storage/storage.service';

const VERSIONS: Array<{ format: ProductFormat; medium: ProductMedium }> = [
  { format: 'PDF', medium: 'HINDI' },
  { format: 'PDF', medium: 'ENGLISH' },
  { format: 'PHYSICAL', medium: 'HINDI' },
  { format: 'PHYSICAL', medium: 'ENGLISH' },
];
const KINDS: ProductKind[] = ['NOTES', 'TEST_SERIES'];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

function codeOf(value: string) {
  return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8) || 'SUB';
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogService,
    private readonly storage: StorageService,
  ) {}

  async stats() {
    const [orders, paid, products, exams] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'PAID' } }),
      this.prisma.product.count(),
      this.prisma.exam.count(),
    ]);
    const revenue = await this.prisma.order.aggregate({
      where: { status: 'PAID' },
      _sum: { amountPaise: true },
    });
    return {
      orders,
      paid,
      products,
      exams,
      revenuePaise: revenue._sum.amountPaise || 0,
      storage: this.storage.usingCloud() ? 'gcs' : 'local',
    };
  }

  exams() {
    return this.prisma.exam.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        groups: { orderBy: { sortOrder: 'asc' } },
        subjects: { orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  async createExam(input: { name: string; code?: string }) {
    const name = input.name.trim();
    if (name.length < 2) throw new BadRequestException('Exam naam daalo');
    const slug = slugify(name);
    const code = (input.code || codeOf(name)).toUpperCase();
    const last = await this.prisma.exam.findFirst({ orderBy: { sortOrder: 'desc' } });
    const exam = await this.prisma.exam.create({
      data: {
        name,
        slug,
        code,
        sortOrder: (last?.sortOrder || 0) + 1,
        seoTitle: `${name} Notes, Test Series aur Books | PDF Wallah`,
        seoDescription: `${name} ke Hindi/English PDF notes, test series aur physical books.`,
      },
    });
    await this.catalog.invalidate();
    return exam;
  }

  async updateExam(id: string, data: { name?: string; visible?: boolean; sortOrder?: number }) {
    const exam = await this.prisma.exam.update({ where: { id }, data });
    await this.catalog.invalidate();
    return exam;
  }

  async createGroup(examId: string, name: string) {
    const exam = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Exam nahi mila');
    const group = await this.prisma.catalogGroup.create({
      data: { examId, name: name.trim(), slug: slugify(name) },
    });
    await this.catalog.invalidate();
    return group;
  }

  async createSubject(examId: string, name: string, groupId?: string) {
    const exam = await this.prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) throw new NotFoundException('Exam nahi mila');
    const group = groupId
      ? await this.prisma.catalogGroup.findFirst({ where: { id: groupId, examId } })
      : null;
    const slug = group ? `${group.slug}-${slugify(name)}` : slugify(name);
    const subject = await this.prisma.subject.create({
      data: { examId, groupId: group?.id, name: name.trim(), slug },
    });
    await this.ensureProducts(exam, subject, group?.name);
    await this.catalog.invalidate();
    return subject;
  }

  async updateSubject(id: string, data: { name?: string; visible?: boolean }) {
    const subject = await this.prisma.subject.update({ where: { id }, data });
    await this.catalog.invalidate();
    return subject;
  }

  async products(query: { examId?: string; q?: string }) {
    return this.prisma.product.findMany({
      where: {
        ...(query.examId ? { examId: query.examId } : {}),
        ...(query.q
          ? {
              OR: [
                { title: { contains: query.q, mode: 'insensitive' } },
                { productCode: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { exam: true, subject: true },
      orderBy: [{ exam: { sortOrder: 'asc' } }, { title: 'asc' }],
      take: 80,
    });
  }

  async updateProduct(
    id: string,
    data: {
      title?: string;
      description?: string;
      pricePaise?: number | null;
      stock?: number | null;
      visible?: boolean;
    },
  ) {
    const product = await this.prisma.product.update({ where: { id }, data });
    await this.catalog.invalidate();
    return product;
  }

  async upload(
    productId: string,
    field: 'cover' | 'demo' | 'full',
    file: Express.Multer.File,
  ) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product nahi mila');
    if (!file?.buffer?.length) throw new BadRequestException('File nahi mili');
    if (field === 'cover') {
      if (!file.mimetype.startsWith('image/')) throw new BadRequestException('Cover photo image honi chahiye');
      const ext = file.mimetype.includes('png') ? 'png' : file.mimetype.includes('webp') ? 'webp' : 'jpg';
      const key = `covers/${product.productCode}.${ext}`;
      await this.storage.save(key, file.buffer, file.mimetype);
      await this.prisma.product.update({ where: { id: productId }, data: { coverKey: key } });
    } else {
      if (file.mimetype !== 'application/pdf') throw new BadRequestException('PDF file chahiye');
      const key = `${field === 'demo' ? 'demo' : 'full'}/${product.productCode}.pdf`;
      await this.storage.save(key, file.buffer, 'application/pdf');
      await this.prisma.product.update({
        where: { id: productId },
        data: field === 'demo' ? { demoPdfKey: key } : { fullPdfKey: key },
      });
    }
    await this.prisma.auditLog.create({
      data: { action: `upload:${field}`, meta: { productId, key: file.originalname } },
    });
    await this.catalog.invalidate();
    return { ok: true };
  }

  orders() {
    return this.prisma.order.findMany({
      include: { items: true, user: { select: { phone: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async setFulfillment(id: string, fulfillment: 'PENDING' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED') {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order nahi mila');
    if (order.fulfillment === 'NOT_REQUIRED') {
      throw new BadRequestException('PDF order me dispatch nahi hota');
    }
    return this.prisma.order.update({ where: { id }, data: { fulfillment } });
  }

  settings() {
    return this.prisma.siteSetting.findMany();
  }

  async updateSettings(data: Record<string, string>) {
    const allowed = ['deliveryPaise', 'pdfDownloadLimit', 'pdfExpiryDays'];
    for (const key of allowed) {
      if (data[key] != null) {
        await this.prisma.siteSetting.upsert({
          where: { key },
          update: { value: String(data[key]) },
          create: { key, value: String(data[key]) },
        });
      }
    }
    await this.catalog.invalidate();
    return this.settings();
  }

  private async ensureProducts(
    exam: { id: string; name: string; code: string },
    subject: { id: string; name: string },
    groupName?: string,
  ) {
    for (const version of VERSIONS) {
      for (const kind of KINDS) {
        const kindLabel = kind === 'NOTES' ? 'Notes' : 'Test Series';
        const medium = version.medium === 'HINDI' ? 'Hindi Medium' : 'English Medium';
        const title = `${exam.name} ${groupName ? groupName + ' ' : ''}${subject.name} ${kindLabel}`;
        const productCode = `${exam.code}-${groupName ? codeOf(groupName) + '-' : ''}${codeOf(subject.name)}-${
          version.medium === 'HINDI' ? 'HIN' : 'ENG'
        }-${version.format === 'PDF' ? 'PDF' : 'BOOK'}-${kind === 'NOTES' ? 'N' : 'TS'}`;
        await this.prisma.product.create({
          data: {
            examId: exam.id,
            subjectId: subject.id,
            kind,
            medium: version.medium,
            format: version.format,
            title,
            description: `${title} — ${medium}. Pehle Demo dekho, pasand aaye to Buy karo.`,
            chips: [kindLabel, medium, version.format === 'PDF' ? 'PDF' : 'Physical Book'],
            productCode,
            stock: version.format === 'PHYSICAL' ? 0 : null,
          },
        });
      }
    }
  }
}
