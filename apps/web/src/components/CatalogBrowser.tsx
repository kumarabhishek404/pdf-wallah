'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { VERSION_TABS, mediumLabel } from '@pdf-wallah/shared';
import { api } from '@/lib/api';
import { Exam, ExamTree, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

export function CatalogBrowser({ initialSlug }: { initialSlug?: string }) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [slug, setSlug] = useState(initialSlug || '');
  const [tree, setTree] = useState<ExamTree | null>(null);
  const [versionKey, setVersionKey] = useState<(typeof VERSION_TABS)[number]['key']>('hindi-pdf');
  const [groupId, setGroupId] = useState<string>('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [searchHits, setSearchHits] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const version = VERSION_TABS.find((v) => v.key === versionKey) || VERSION_TABS[0];
  const exam = exams.find((row) => row.slug === slug);
  const subject = tree?.subjects.find((row) => row.id === subjectId);
  const book = version.format === 'PHYSICAL';

  useEffect(() => {
    api<Exam[]>('/catalog/exams')
      .then((rows) => {
        setExams(rows);
        setSlug((current) => {
          if (current) return current;
          const preferred = rows.find((row) => row.slug === 'upsi-daroga') || rows[0];
          return preferred?.slug || '';
        });
      })
      .catch((err: Error) => setError(err.message || 'Catalog load nahi hua'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!slug) return;
    api<ExamTree>(`/catalog/exams/${slug}`)
      .then((data) => {
        setTree(data);
        const firstGroup = data.groups[0]?.id || '';
        setGroupId(firstGroup);
        const firstSubject = data.subjects.find((s) => !firstGroup || s.groupId === firstGroup) || data.subjects[0];
        setSubjectId(firstSubject?.id || '');
      })
      .catch((err: Error) => setError(err.message || 'Exam load nahi hua'));
  }, [slug]);

  useEffect(() => {
    if (!slug || !subjectId) return;
    const params = new URLSearchParams({
      exam: slug,
      format: version.format,
      medium: version.medium,
      subjectId,
    });
    api<Product[]>(`/catalog/products?${params.toString()}`)
      .then(setProducts)
      .catch((err: Error) => setError(err.message || 'Products load nahi hue'));
  }, [slug, subjectId, version.format, version.medium]);

  const subjects = useMemo(() => {
    if (!tree) return [];
    return tree.subjects.filter((s) => !groupId || s.groupId === groupId);
  }, [tree, groupId]);

  async function runSearch(e?: FormEvent) {
    e?.preventDefault();
    if (search.trim().length < 2) {
      setSearchHits([]);
      return;
    }
    try {
      setError('');
      setSearchHits(await api<Product[]>(`/catalog/search?q=${encodeURIComponent(search.trim())}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search fail');
    }
  }

  if (loading) return <p className="owner-note">Catalog load ho raha hai...</p>;

  return (
    <div>
      {error ? <p className="warn">{error}</p> : null}

      <p className="tab-label" id="examTabLabel">Step 1 — Apna exam chuno</p>
      <div className="exam-tabs" role="group" aria-labelledby="examTabLabel">
        {exams.map((row) => (
          <button
            key={row.id}
            type="button"
            className="exam-tab"
            aria-pressed={slug === row.slug}
            onClick={() => setSlug(row.slug)}
          >
            {row.name}
          </button>
        ))}
      </div>

      <p className="tab-label" id="versionTabLabel">Step 2 — Version chuno (ye order har exam me fix rahega)</p>
      <div className="version-tabs" role="group" aria-labelledby="versionTabLabel">
        {VERSION_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`version-tab ${tab.format === 'PHYSICAL' ? 'book' : 'pdf'}`}
            aria-pressed={versionKey === tab.key}
            onClick={() => setVersionKey(tab.key)}
          >
            <span className="v-num">{tab.order}</span>
            <span><b>{tab.title}</b><small>{tab.subtitle}</small></span>
          </button>
        ))}
      </div>

      <div className={`format-banner compact ${book ? 'book' : 'pdf'}`} aria-live="polite">
        <span className="fb-tag">{book ? 'PHYSICAL BOOK' : 'PDF'} — {mediumLabel(version.medium).toUpperCase()}</span>
        <h2>{book ? 'Ye Physical Book hai — chhapi hui book courier se ghar aayegi, PDF nahi milegi' : 'Ye PDF hai — phone me milegi, ghar par book nahi aayegi'}</h2>
        <p>
          Aapne &quot;{version.title}&quot; chuna hai. Neeche {exam?.name || 'is exam'} ke subject tab hain — subject chuno, us subject ke Notes aur Test Series dono {book ? 'ki chhapi hui book ke card' : 'ke PDF card'} dikhenge.
        </p>
      </div>

      {tree && tree.groups.length > 0 ? (
        <>
          <p className="tab-label">Class / Post chuno</p>
          <div className="subject-tabs" role="group" aria-label="Class ya post">
            {tree.groups.map((group) => (
              <button
                key={group.id}
                type="button"
                className="subject-tab"
                aria-pressed={groupId === group.id}
                onClick={() => {
                  setGroupId(group.id);
                  const first = tree.subjects.find((s) => s.groupId === group.id);
                  setSubjectId(first?.id || '');
                }}
              >
                {group.name}
              </button>
            ))}
          </div>
        </>
      ) : null}

      <p className="tab-label" id="subjectTabLabel">Step 3 — Subject ka tab chuno</p>
      <div className="subject-tabs" role="group" aria-labelledby="subjectTabLabel">
        {subjects.map((row) => (
          <button
            key={row.id}
            type="button"
            className="subject-tab"
            aria-pressed={subjectId === row.id}
            onClick={() => setSubjectId(row.id)}
          >
            {row.name}
          </button>
        ))}
      </div>

      <p className="selection-line" aria-live="polite">
        Aap dekh rahe hain: {exam?.name || 'Exam'} • {version.title} • Subject: {subject?.name || 'Subject'}
      </p>

      <p className="tab-label">Step 4 — Is subject ke Notes aur Test Series, dono ke card</p>
      {products.length ? (
        <div className="cards two">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>Is selection me abhi product nahi mila</h3>
          <p>Dusra subject ya version chuno, ya WhatsApp par pooch lo.</p>
        </div>
      )}

      <p className="tab-label">Search — exam, subject ya product code</p>
      <form className="search-row" onSubmit={(e) => void runSearch(e)}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Jaise UP TGT Social Science" />
        <button className="btn btn-orange" type="submit">Search</button>
      </form>
      {searchHits.length > 0 ? (
        <div className="cards two">
          {searchHits.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
