import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { api } from '../services/api';

function Header({ user, token, cartVersion = 0, onLogout }) {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (user?.role !== 'user' || !token) {
      setCartCount(0);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = await api.getCart(token);
        if (!cancelled) setCartCount(data.count ?? 0);
      } catch {
        if (!cancelled) setCartCount(0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.role, token, cartVersion]);

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="logo-wrap">
          <span className="brand-icon">EC</span>
          <div>
            <h1>ShopMart</h1>
            <p>Your organization storefront</p>
          </div>
        </Link>
        <nav className="header-nav">
          <Link to="/">Home</Link>
          {!user && <Link to="/login">Sign In</Link>}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'active' : '')}>
                Products
              </NavLink>
              <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
                Orders
              </NavLink>
              <NavLink to="/admin/contact-settings" className={({ isActive }) => (isActive ? 'active' : '')}>
                Contact
              </NavLink>
              <NavLink to="/admin/shop-filters" className={({ isActive }) => (isActive ? 'active' : '')}>
                Shop filters
              </NavLink>
            </>
          )}
          {user?.role === 'user' && (
            <>
              <NavLink to="/shop" className={({ isActive }) => (isActive ? 'active' : '')}>
                Shop
              </NavLink>
              <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active nav-cart-link' : 'nav-cart-link')}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.15.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
                  />
                </svg>
                Cart
                {cartCount > 0 && <span className="header-cart-badge">{cartCount}</span>}
              </NavLink>
              <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
                Orders
              </NavLink>
              <NavLink to="/about" className={({ isActive }) => (isActive ? 'active' : '')}>
                About
              </NavLink>
            </>
          )}
          {user && (
            <>
              <span className="header-user-greet">Hi, {user.full_name?.split(' ')[0]}</span>
              <button type="button" className="ghost-btn" onClick={onLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
      {user?.role === 'admin' && (
        <div className="header-subnav">
          <div className="header-subnav-inner">
            <NavLink to="/admin/dashboard">Analytics Dashboard</NavLink>
            <NavLink to="/admin/products">Manage Products</NavLink>
            <NavLink to="/admin/orders">Customer Orders</NavLink>
            <NavLink to="/admin/contact-settings">Contact settings</NavLink>
            <NavLink to="/admin/shop-filters">Shop filters</NavLink>
          </div>
        </div>
      )}
      {user?.role === 'user' && (
        <div className="header-subnav">
          <div className="header-subnav-inner">
            <NavLink to="/shop">All Products</NavLink>
            <NavLink to="/cart">Your Cart</NavLink>
            <NavLink to="/checkout">Checkout</NavLink>
            <NavLink to="/orders">Order History</NavLink>
            <NavLink to="/about">About Us</NavLink>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
