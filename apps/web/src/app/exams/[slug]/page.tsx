import { CatalogBrowser } from '@/components/CatalogBrowser';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const res = await fetch(`${API}/catalog/exams/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return { title: 'Exam' };
    const exam = await res.json();
    return {
      title: { absolute: exam.seoTitle || `${exam.name} | PDF Wallah Prayagraj` },
      description: exam.seoDescription,
    };
  } catch {
    return { title: 'Exam' };
  }
}

export default async function ExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <main className="page-shell">
      <div className="wrap">
        <div className="sec-head">
          <div className="rule" />
          <h2>Exam <span>Tabs</span> — Notes &amp; Test Series</h2>
        </div>
        <CatalogBrowser initialSlug={slug} />
      </div>
    </main>
  );
}
