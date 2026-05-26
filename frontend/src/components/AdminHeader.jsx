import { Link, NavLink } from 'react-router-dom';
import '../styles/store-header.css';

function AdminHeader({ user, onLogout }) {
  return (
    <header className="store-header">
      <div className="store-header-top">
        <div className="store-header-inner">
          <Link to="/admin/dashboard" className="store-logo">
            Technomatz
          </Link>

          <nav className="store-nav store-nav-admin" aria-label="Admin">
            <NavLink
              to="/admin/dashboard"
              end
              className={({ isActive }) => (isActive ? 'store-nav-link active' : 'store-nav-link')}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/admin/products"
              className={({ isActive }) => (isActive ? 'store-nav-link active' : 'store-nav-link')}
            >
              Products
            </NavLink>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) => (isActive ? 'store-nav-link active' : 'store-nav-link')}
            >
              Orders
            </NavLink>
            <NavLink
              to="/admin/contact-settings"
              className={({ isActive }) => (isActive ? 'store-nav-link active' : 'store-nav-link')}
            >
              Contact
            </NavLink>
            <NavLink
              to="/admin/shop-filters"
              className={({ isActive }) => (isActive ? 'store-nav-link active' : 'store-nav-link')}
            >
              Shop filters
            </NavLink>
          </nav>

          <div className="store-header-actions">
            <span className="admin-header-badge" title="Admin session">
              Admin
            </span>
            {user && (
              <span className="admin-header-greet">Hi, {user.full_name?.split(' ')[0]}</span>
            )}
            {user && (
              <button type="button" className="store-logout-btn" onClick={onLogout}>
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
