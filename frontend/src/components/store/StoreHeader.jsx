import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { STORE_NAV } from '../../store/constants';
import { useDebounce } from '../../hooks/useDebounce';
import '../../styles/store-header.css';

const SEARCH_DEBOUNCE_MS = 400;

function StoreHeader({ user, token, cartVersion = 0, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [cartCount, setCartCount] = useState(0);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search.trim(), SEARCH_DEBOUNCE_MS);
  const skipDebounceNav = useRef(true);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    if (!token) {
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
  }, [token, cartVersion]);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    if (skipDebounceNav.current) {
      skipDebounceNav.current = false;
      return;
    }

    const current = searchParams.get('search') || '';
    if (debouncedSearch === current) return;

    const params = new URLSearchParams(searchParams);
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    } else {
      params.delete('search');
    }

    const qs = params.toString();
    const target = qs ? `/shop?${qs}` : '/shop';

    if (location.pathname.startsWith('/shop')) {
      navigate(target, { replace: true });
    } else if (debouncedSearch) {
      navigate(target);
    }
  }, [debouncedSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = search.trim();
    const params = new URLSearchParams(searchParams);
    if (q) params.set('search', q);
    else params.delete('search');
    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : '/shop');
  };

  return (
    <header className="store-header">
      <div className="store-header-top">
        <div className="store-header-inner">
          <Link to="/shop" className="store-logo">
            Technomatz
          </Link>

          <nav className="store-nav" aria-label="Categories">
            {STORE_NAV.map((item) => (
              <Link key={item} to="/shop" className="store-nav-link">
                {item}
              </Link>
            ))}
          </nav>

          <div className="store-header-actions">
            <form className="store-search" onSubmit={handleSearchSubmit}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"
                />
              </svg>
              <input
                type="search"
                placeholder="Try searching 'T-shirts'"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search products"
              />
            </form>

            <div className="store-account-menu" onMouseEnter={() => setAccountOpen(true)} onMouseLeave={() => setAccountOpen(false)}>
              <button type="button" className="store-icon-btn store-account-trigger" title="Account" aria-haspopup="true">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                  />
                </svg>
              </button>
              {accountOpen && (
                <div className={`store-account-dropdown ${accountOpen ? 'open' : ''}`} role="menu">
                  <NavLink to="/profile" role="menuitem" onClick={() => setAccountOpen(false)}>
                    Profile
                  </NavLink>
                  <NavLink to="/orders" role="menuitem" onClick={() => setAccountOpen(false)}>
                    Orders
                  </NavLink>
                  <NavLink to="/contact" role="menuitem" onClick={() => setAccountOpen(false)}>
                    Contact / Support
                  </NavLink>
                </div>
              )}
            </div>

            <NavLink to="/shop" className="store-icon-btn" title="Wishlist">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                />
              </svg>
            </NavLink>

            <NavLink to="/cart" className="store-icon-btn store-cart-btn" title="Cart">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.15.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03L21.7 4H5.21l-.94-2H1zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
                />
              </svg>
              {cartCount > 0 && <span className="store-cart-badge">{cartCount}</span>}
            </NavLink>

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

export default StoreHeader;
