'use client';

import { useRouter } from 'next/navigation';
import { formatLabel, mediumLabel, rupeesFromPaise } from '@pdf-wallah/shared';
import { api, fileUrl } from '@/lib/api';
import { Product } from '@/lib/types';
import { useAuth } from './AuthProvider';

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { user } = useAuth();
  const book = product.format === 'PHYSICAL';
  const medium = mediumLabel(product.medium);
  const kind = product.kind === 'NOTES' ? 'Notes' : 'Test Series';
  const price = rupeesFromPaise(product.pricePaise);

  async function buy() {
    if (!user) {
      router.push(`/login?next=/checkout&product=${product.id}`);
      return;
    }
    try {
      await api('/cart', { method: 'POST', body: JSON.stringify({ productId: product.id, quantity: 1 }) });
      router.push('/checkout');
    } catch {
      router.push('/login?next=/checkout&product=' + product.id);
    }
  }

  return (
    <article className={`card${book ? ' book-card' : ''}`}>
      <div className="card-top">
        <div className="cover-wrap">
          <div className={`cover${book ? ' book-cover' : ''}`}>
            <span className="cv-format">{book ? 'Book' : 'PDF'}</span>
            <div className="cv-exam">{product.examName}</div>
            <div className="cv-title">{product.subjectName}</div>
            <div className="cv-medium">{kind}<br />{medium}</div>
            {product.hasCover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="uploaded" src={fileUrl(`/files/cover/${product.id}`)} alt={`${product.title} cover`} />
            ) : null}
          </div>
        </div>
        <div className="card-intro">
          <p className="card-meta">
            <span className={`meta-pill${book ? ' book' : ''}`}>{formatLabel(product.format)}</span>
            <span>{medium}</span>
            <span>{kind}</span>
          </p>
          <h3>{product.title}</h3>
          <p className="desc">{product.description}</p>
        </div>
      </div>
      <p className="warn">
        {book
          ? 'Dhyan do: ye Physical Book hai — chhapi hui book courier se ghar aayegi, PDF nahi milegi.'
          : 'Dhyan do: ye PDF hai — phone me milegi, ghar par book nahi aayegi.'}
      </p>
      <div className="card-foot">
        <div className="card-price">
          <span className="price">{price}</span>
          <span className="code">{product.productCode}</span>
        </div>
        <div className="demo-buy">
          <button
            type="button"
            className="btn btn-demo"
            disabled={!product.hasDemo}
            onClick={() => window.open(fileUrl(`/files/demo/${product.id}`), '_blank', 'noopener')}
          >
            Demo Dekho
          </button>
          <button type="button" className="btn btn-buy" onClick={() => void buy()}>
            Buy Karo
          </button>
        </div>
      </div>
    </article>
  );
}
