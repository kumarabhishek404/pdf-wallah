import type { MetadataRoute } from 'next';

const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    { url: site, changeFrequency: 'daily', priority: 1 },
  ];
  try {
    const res = await fetch(`${api}/catalog/exams`, { next: { revalidate: 300 } });
    if (!res.ok) return base;
    const exams = (await res.json()) as Array<{ slug: string }>;
    return [
      ...base,
      ...exams.map((exam) => ({
        url: `${site}/exams/${exam.slug}`,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return base;
  }
}
