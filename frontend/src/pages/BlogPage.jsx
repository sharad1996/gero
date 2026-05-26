import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { getProductImageUrl } from '../utils/productImage';
import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import '../styles/info-pages.css';

function formatBlogDate(value) {
  if (!value) return 'Recently added';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function BlogPage({ token, user }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    (async () => {
      setLoading(true);
      try {
        const data = await api.getProducts(token, { sort: 'newest' });
        setProducts((data.products || []).slice(0, 8));
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  return (
    <StorePageShell user={user}>
      <InfoPageHero
        title="Blog"
        subtitle="Latest drops — our 8 newest products with the date they were added."
      />

      {loading && <p className="info-content-card">Loading latest products…</p>}

      {!loading && !products.length && (
        <article className="info-content-card">
          <p>No products yet. Check back when your admin adds new items to the catalog.</p>
          <Link to="/shop">Browse shop →</Link>
        </article>
      )}

      {!loading && products.length > 0 && (
        <div className="blog-grid">
          {products.map((product) => (
            <article key={product.id} className="blog-card">
              <div className="blog-card-img-wrap">
                <img src={getProductImageUrl(product)} alt={product.title} loading="lazy" />
              </div>
              <div className="blog-card-body">
                <time className="blog-card-date" dateTime={product.created_at}>
                  Added {formatBlogDate(product.created_at)}
                </time>
                <h2 className="blog-card-title">{product.title}</h2>
                <p className="blog-card-price">₹ {Number(product.price).toLocaleString('en-IN')}</p>
                <Link to="/shop" className="blog-card-link">
                  Shop now →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </StorePageShell>
  );
}

export default BlogPage;
