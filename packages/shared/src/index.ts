export const BRAND = {
  name: 'PDF Wallah | Prayagraj',
  shortName: 'PDF Wallah',
  city: 'Prayagraj',
  domain: 'pdfwallah.com',
  whatsapp: '8299591649',
  whatsappIntl: '918299591649',
} as const;

export const SOCIAL = {
  telegramMain: 'https://t.me/PDF_Wallah_Notess',
  telegramTgt: 'https://t.me/UPTGT_PGT_2026',
  youtube: 'https://youtube.com/@pdf_wallah_notes',
  facebook: 'https://www.facebook.com/PDFWALLAHh',
  whatsappChannel: 'https://whatsapp.com/channel/0029Vb7Fa4t4inooj00im80q',
  instagram: 'https://instagram.com/PDF_Wallah_',
  whatsapp: 'https://wa.me/918299591649',
} as const;

export const VERSION_TABS = [
  {
    key: 'hindi-pdf',
    order: 1,
    format: 'PDF' as const,
    medium: 'HINDI' as const,
    title: 'Hindi Version — PDF',
    subtitle: 'PDF phone me milegi, Hindi Medium me',
  },
  {
    key: 'english-pdf',
    order: 2,
    format: 'PDF' as const,
    medium: 'ENGLISH' as const,
    title: 'English Version — PDF',
    subtitle: 'PDF phone me milegi, English Medium me',
  },
  {
    key: 'hindi-book',
    order: 3,
    format: 'PHYSICAL' as const,
    medium: 'HINDI' as const,
    title: 'Physical Book Order — Hindi Version',
    subtitle: 'Chhapi hui book courier se ghar aayegi, Hindi Medium me',
  },
  {
    key: 'english-book',
    order: 4,
    format: 'PHYSICAL' as const,
    medium: 'ENGLISH' as const,
    title: 'Physical Book Order — English Medium',
    subtitle: 'Chhapi hui book courier se ghar aayegi, English Medium me',
  },
] as const;

export type ProductFormat = 'PDF' | 'PHYSICAL';
export type ProductMedium = 'HINDI' | 'ENGLISH';
export type ProductKind = 'NOTES' | 'TEST_SERIES';

export function mediumLabel(medium: ProductMedium): string {
  return medium === 'HINDI' ? 'Hindi Medium' : 'English Medium';
}

export function formatLabel(format: ProductFormat): string {
  return format === 'PDF' ? 'PDF' : 'PHYSICAL BOOK';
}

export function rupeesFromPaise(paise: number | null | undefined): string {
  if (paise == null) return 'Price admin se aayegi';
  return `₹${(paise / 100).toLocaleString('en-IN')}`;
}

export function waLink(text: string): string {
  return `https://wa.me/${BRAND.whatsappIntl}?text=${encodeURIComponent(text)}`;
}
