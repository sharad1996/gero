import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
// import { getProductImageUrl } from '../utils/productImage';
import StorePageShell from '../components/store/StorePageShell';
import InfoPageHero from '../components/store/InfoPageHero';
import '../styles/info-pages.css';

function AboutPage({ token, user }) {
  const [productCount, setProductCount] = useState(0);
  // const [featured, setFeatured] = useState([]);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getProducts(token, { sort: 'featured' });
        const list = data.products || [];
        setProductCount(list.length);
        // setFeatured(list.slice(0, 4));
      } catch {
        setProductCount(0);
        // setFeatured([]);
      }
    })();
  }, [token]);

  return (
    <StorePageShell user={user}>
      <InfoPageHero
        title="About Us"
        subtitle={`Your private fashion storefront — powered for ${user?.organization_code || 'your organization'}.`}
      />

      <article className="info-content-card">
        <h2>Who we are</h2>
        <p>
          Technomatz is a modern multi-organization e-commerce platform. Your store,{' '}
          <strong>{user?.organization_code}</strong>, is managed by your admin team and available only to
          registered members like you, {user?.full_name}.
        </p>
        <p>
          We bring together curated catalogues, secure checkout, order tracking, and a shopping experience inspired
          by leading fashion brands — built for speed, style, and simplicity.
        </p>
      </article>

      <div className="about-stats">
        <div className="about-stat">
          <strong>{productCount || '—'}</strong>
          <span>Products in your store</span>
        </div>
        <div className="about-stat">
          <strong>7</strong>
          <span>Day return window</span>
        </div>
        <div className="about-stat">
          <strong>24–48h</strong>
          <span>Order processing</span>
        </div>
      </div>

      <article className="info-content-card">
        <h2>What we offer</h2>
        <ul>
          <li>Men&apos;s, Women&apos;s, and Kids categories with smart filters</li>
          <li>Organization-scoped shopping — only your catalog, your prices</li>
          <li>Cart, checkout, profile, and order history in one place</li>
          <li>Demo payment options (COD, card, UPI) for a full purchase flow</li>
        </ul>
      </article>

      <article className="info-content-card">
        <h2>Our promise</h2>
        <p>
          Quality products, transparent policies, and support when you need it. Read our{' '}
          <Link to="/shipping-policy">Shipping</Link>, <Link to="/refund-policy">Refund</Link>, and{' '}
          <Link to="/faqs">FAQ</Link> pages anytime from the footer.
        </p>
      </article>

      {/* {featured.length > 0 && (
        <>
          <h2 style={{ margin: '1.25rem 0 0.75rem', fontSize: '1.1rem' }}>Featured from your catalog</h2>
          <div className="blog-grid">
            {featured.map((product) => (
              <figure key={product.id} className="blog-card">
                <div className="blog-card-img-wrap">
                  <img src={getProductImageUrl(product)} alt={product.title} loading="lazy" />
                </div>
                <figcaption className="blog-card-body">
                  <p className="blog-card-title">{product.title}</p>
                  <Link to="/shop" className="blog-card-link">
                    View in shop →
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )} */}
    </StorePageShell>
  );
}

export default AboutPage;
