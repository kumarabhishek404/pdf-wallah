import { PrismaClient, ProductFormat, ProductKind, ProductMedium } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { EXAMS, slugify } from './catalog';

const prisma = new PrismaClient();

const VERSIONS: Array<{ format: ProductFormat; medium: ProductMedium }> = [
  { format: 'PDF', medium: 'HINDI' },
  { format: 'PDF', medium: 'ENGLISH' },
  { format: 'PHYSICAL', medium: 'HINDI' },
  { format: 'PHYSICAL', medium: 'ENGLISH' },
];

const KINDS: ProductKind[] = ['NOTES', 'TEST_SERIES'];

function mediumLabel(medium: ProductMedium) {
  return medium === 'HINDI' ? 'Hindi Medium' : 'English Medium';
}

function tinyPdf(title: string) {
  const safe = title.replace(/[()\\]/g, ' ').slice(0, 60);
  const stream = `BT /F1 12 Tf 40 100 Td (${safe}) Tj ET`;
  const objects = [
    '1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n',
    '2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n',
    '3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj\n',
    `4 0 obj<< /Length ${stream.length} >>stream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\n',
  ];
  let offset = 9;
  const offsets = [0];
  let body = '%PDF-1.1\n';
  for (const obj of objects) {
    offsets.push(offset);
    body += obj;
    offset += obj.length;
  }
  const xrefStart = body.length;
  let xref = `xref\n0 6\n0000000000 65535 f \n`;
  for (let i = 1; i <= 5; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  return Buffer.from(
    `${body}${xref}trailer<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
  );
}

function featured(examSlug: string, subjectName: string, kind: ProductKind, medium: ProductMedium) {
  if (examSlug === 'upsi-daroga' && subjectName === 'GK' && kind === 'TEST_SERIES') {
    return {
      title: 'UPSI Daroga Paid Test Series',
      description:
        'Poori series ka full set. PYQ ke saath naye pattern ke critical thinking sawal. 1 January 2027 se available. Sirf Demo PDF milegi, free PDF nahi.',
      chips: [
        'Paid Series',
        '1 January 2027 se',
        '60 Sets',
        '9,600 MCQs',
        'PYQ & Syllabus Based 30 Sets',
        'AI & Critical Thinking Based 30 Sets',
        'Detailed Explanations',
        'OMR Sheets',
        'Updated GS, BNS & BNSS 2026',
      ],
      codeBase: medium === 'HINDI' ? 'UPSI-HIN' : 'UPSI-ENG',
    };
  }
  if (examSlug === 'up-tgt' && subjectName === 'GK' && kind === 'NOTES' && medium === 'HINDI') {
    return {
      title: 'UP TGT General Studies Notes 2026',
      description:
        '220 pages ke Hindi notes, jisme poora General Studies ek hi jagah mil jayega.',
      chips: ['220 Pages', 'Current Affairs', 'History', 'Polity', 'Economy', 'Geography', 'Science', 'ICT', 'MCQs + Explanations'],
      codeBase: 'TGT-GS-HIN',
    };
  }
  if (examSlug === 'up-pgt' && subjectName === 'GK' && kind === 'NOTES' && medium === 'HINDI') {
    return {
      title: 'UP PGT General Studies Notes 2026',
      description:
        '220 pages ke Hindi notes, jisme poora General Studies ek hi jagah mil jayega.',
      chips: ['220 Pages', 'Current Affairs', 'History', 'Polity', 'Economy', 'Geography', 'Science', 'ICT', 'MCQs + Explanations'],
      codeBase: 'PGT-GS-HIN',
    };
  }
  if (
    examSlug === 'up-tgt' &&
    subjectName === 'Social Science' &&
    kind === 'TEST_SERIES'
  ) {
    return {
      title: 'UP TGT Social Science — Civics Practice Set 01',
      description:
        'Bilingual practice set. Exam jaisi practice karo aur har sawal ka sahi jawab explanation ke saath samjho.',
      chips: ['Bilingual Set', '45 Questions', 'Detailed Explanations', 'OMR Sheet', 'Answer Key'],
      codeBase: medium === 'HINDI' ? 'TGT-CIV-HIN' : 'TGT-CIV-ENG',
    };
  }
  return null;
}

async function main() {
  const uploadRoot = join(process.cwd(), 'uploads');
  mkdirSync(join(uploadRoot, 'demo'), { recursive: true });
  mkdirSync(join(uploadRoot, 'full'), { recursive: true });
  mkdirSync(join(uploadRoot, 'covers'), { recursive: true });

  const adminEmail = process.env.ADMIN_EMAIL || 'owner@pdfwallah.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeThisAdminPass!';
  const samplePrices = process.env.SEED_SAMPLE_PRICES === 'true';

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: 'ADMIN' },
    create: {
      email: adminEmail,
      name: 'PDF Wallah Owner',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      phone: '8299591649',
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: 'deliveryPaise' },
    update: {},
    create: { key: 'deliveryPaise', value: '7900' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'pdfDownloadLimit' },
    update: {},
    create: { key: 'pdfDownloadLimit', value: '5' },
  });
  await prisma.siteSetting.upsert({
    where: { key: 'pdfExpiryDays' },
    update: {},
    create: { key: 'pdfExpiryDays', value: '30' },
  });

  let examOrder = 0;
  for (const examSeed of EXAMS) {
    const exam = await prisma.exam.upsert({
      where: { slug: examSeed.slug },
      update: {
        name: examSeed.name,
        code: examSeed.code,
        seoTitle: examSeed.seoTitle,
        seoDescription: examSeed.seoDescription,
        sortOrder: examOrder,
      },
      create: {
        slug: examSeed.slug,
        name: examSeed.name,
        code: examSeed.code,
        seoTitle: examSeed.seoTitle,
        seoDescription: examSeed.seoDescription,
        sortOrder: examOrder,
      },
    });
    examOrder += 1;

    const subjectRows: Array<{ id: string; name: string; slug: string; groupName?: string }> = [];

    if (examSeed.groups) {
      let groupOrder = 0;
      for (const groupSeed of examSeed.groups) {
        const group = await prisma.catalogGroup.upsert({
          where: { examId_slug: { examId: exam.id, slug: groupSeed.slug } },
          update: { name: groupSeed.name, sortOrder: groupOrder, visible: true },
          create: {
            examId: exam.id,
            slug: groupSeed.slug,
            name: groupSeed.name,
            sortOrder: groupOrder,
          },
        });
        groupOrder += 1;
        let subjectOrder = 0;
        for (const subjectName of groupSeed.subjects) {
          const slug = `${groupSeed.slug}-${slugify(subjectName)}`;
          const subject = await prisma.subject.upsert({
            where: { examId_slug: { examId: exam.id, slug } },
            update: { name: subjectName, groupId: group.id, sortOrder: subjectOrder, visible: true },
            create: {
              examId: exam.id,
              groupId: group.id,
              slug,
              name: subjectName,
              sortOrder: subjectOrder,
            },
          });
          subjectRows.push({ id: subject.id, name: subjectName, slug, groupName: groupSeed.name });
          subjectOrder += 1;
        }
      }
    } else {
      let subjectOrder = 0;
      for (const subjectName of examSeed.subjects || []) {
        const slug = slugify(subjectName);
        const subject = await prisma.subject.upsert({
          where: { examId_slug: { examId: exam.id, slug } },
          update: { name: subjectName, sortOrder: subjectOrder, visible: true },
          create: { examId: exam.id, slug, name: subjectName, sortOrder: subjectOrder },
        });
        subjectRows.push({ id: subject.id, name: subjectName, slug });
        subjectOrder += 1;
      }
    }

    for (const subject of subjectRows) {
      for (const version of VERSIONS) {
        for (const kind of KINDS) {
          const special = featured(examSeed.slug, subject.name, kind, version.medium);
          const kindLabel = kind === 'NOTES' ? 'Notes' : 'Test Series';
          const title =
            special?.title ||
            `${examSeed.name} ${subject.groupName ? subject.groupName + ' ' : ''}${subject.name} ${kindLabel}`;
          const description =
            special?.description ||
            `${title} — ${examSeed.name} ke ${subject.name} subject ke ${kindLabel} ${mediumLabel(version.medium)} me ${
              version.format === 'PDF'
                ? 'PDF me milenge, phone par padho.'
                : 'chhapi hui book me milenge, courier se ghar aayegi.'
            } Pehle Demo dekho, pasand aaye to Buy karo.`;
          const chips = special?.chips || [
            kindLabel,
            mediumLabel(version.medium),
            version.format === 'PDF' ? 'PDF' : 'Physical Book',
          ];
          const productCode = special
            ? `${special.codeBase}-${version.format === 'PDF' ? 'PDF' : 'BOOK'}-${kind === 'NOTES' ? 'N' : 'TS'}`
            : `${examSeed.code}-${subject.slug.toUpperCase().replace(/[^A-Z0-9]+/g, '').slice(0, 18)}-${
                version.medium === 'HINDI' ? 'HIN' : 'ENG'
              }-${version.format === 'PDF' ? 'PDF' : 'BOOK'}-${kind === 'NOTES' ? 'N' : 'TS'}`;

          const demoKey = `demo/${productCode}.pdf`;
          const fullKey = `full/${productCode}.pdf`;
          const demoPath = join(uploadRoot, demoKey);
          const fullPath = join(uploadRoot, fullKey);
          if (!existsSync(demoPath)) writeFileSync(demoPath, tinyPdf(`${title} DEMO`));
          if (!existsSync(fullPath)) writeFileSync(fullPath, tinyPdf(`${title} FULL PDF`));

          await prisma.product.upsert({
            where: {
              subjectId_kind_medium_format: {
                subjectId: subject.id,
                kind,
                medium: version.medium,
                format: version.format,
              },
            },
            update: {
              title,
              description,
              chips,
              productCode,
              demoPdfKey: demoKey,
              fullPdfKey: version.format === 'PDF' ? fullKey : null,
              stock: version.format === 'PHYSICAL' ? 50 : null,
            },
            create: {
              examId: exam.id,
              subjectId: subject.id,
              kind,
              medium: version.medium,
              format: version.format,
              title,
              description,
              chips,
              productCode,
              pricePaise: samplePrices ? (kind === 'NOTES' ? 19900 : 29900) : null,
              stock: version.format === 'PHYSICAL' ? 50 : null,
              demoPdfKey: demoKey,
              fullPdfKey: version.format === 'PDF' ? fullKey : null,
            },
          });
        }
      }
    }
  }

  const productCount = await prisma.product.count();
  console.log(`Seed complete. Products: ${productCount}. Sample prices: ${samplePrices}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
