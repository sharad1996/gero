import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { getProductImageUrl } from '../utils/productImage';
import '../styles/about.css';

function AboutPage({ token, user }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getProducts(token);
        setProducts((data.products || []).slice(0, 4));
      } catch {
        setProducts([]);
      }
    })();
  }, [token]);

  return (
    <section className="about-page main-content">
      <div className="about-hero">
        <h1>About {user?.organization_code}</h1>
        <p>
          We are a dedicated online storefront for <strong>{user?.organization_code}</strong>. Every product you see
          belongs to your organization&apos;s private catalog — curated by your store admin and available only to
          registered members like you, {user?.full_name}.
        </p>
      </div>

      <div className="about-section">
        <h2>What we offer</h2>
        <ul>
          <li>Quality products across Men&apos;s, Women&apos;s, and Kids categories</li>
          <li>Secure organization-scoped shopping — your data stays within your store</li>
          <li>Easy cart, flexible demo payments (COD, Card demo, UPI demo), and order tracking</li>
          <li>Fresh inventory managed directly by your organization&apos;s admin team</li>
        </ul>
      </div>

      <div className="about-section">
        <h2>How it works</h2>
        <ul>
          <li>Browse the shop, add items to your cart, and checkout with your delivery address</li>
          <li>View order history anytime from the Orders page</li>
          <li>All prices are shown in INR (₹) with live stock updates</li>
        </ul>
      </div>

      {products.length > 0 && (
        <>
          <h2 className="about-products-title">Featured from your store</h2>
          <p className="muted small" style={{ margin: '-0.5rem 0 1rem' }}>
            These are live products from your organization — not from any other store.
          </p>
          <div className="about-product-grid">
            {products.map((product) => (
              <figure key={product.id} className="about-product-tile">
                <img src={getProductImageUrl(product)} alt={product.title} loading="lazy" />
                <figcaption>{product.title}</figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default AboutPage;
