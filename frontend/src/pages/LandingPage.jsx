import { Link } from 'react-router-dom';
import '../styles/landing.css';

function LandingPage({ user }) {
  return (
    <section className="hero-section main-content">
      <div className="hero-banner">
        <h2>Shop smarter with your organization&apos;s private store</h2>
        <p>
          Every organization gets its own colorful catalog. Admins manage products; members shop with cart,
          checkout, and order history — all in one beautiful experience.
        </p>
        <div className="hero-actions">
          {user?.role === 'user' ? (
            <Link to="/shop" className="primary-btn">
              Go to Shop
            </Link>
          ) : user?.role === 'admin' ? (
            <Link to="/admin/dashboard" className="primary-btn">
              Admin Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="primary-btn">
                Sign In / Register
              </Link>
              <Link to="/admin/register" className="secondary-btn">
                Start a Store
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="feature-cards">
        <div className="feature-card">
          <h3>For Store Admins</h3>
          <ul>
            <li>Create your organization &amp; catalog</li>
            <li>Upload product images</li>
            <li>Manage stock &amp; categories</li>
            <li>Delete products safely</li>
          </ul>
        </div>
                <div className="feature-card">
          <h3>For Shoppers</h3>
          <ul>
            <li>Register with your org code</li>
            <li>Browse &amp; filter by category</li>
            <li>Cart, checkout &amp; order tracking</li>
            <li>COD &amp; demo payment options</li>
          </ul>
        </div>
      </div>

      <div className="category-strip">
        <div className="category-tile">
          Men&apos;s
          <span>Clothing &amp; accessories</span>
        </div>
        <div className="category-tile">
          Women&apos;s
          <span>Fashion &amp; lifestyle</span>
        </div>
        <div className="category-tile">
          Kids
          <span>Fun &amp; comfortable</span>
        </div>
      </div>
    </section>
  );
}

export default LandingPage;
