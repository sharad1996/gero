import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AdminHeader from './components/AdminHeader';
import StoreHeader from './components/store/StoreHeader';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginHubPage from './pages/LoginHubPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminRegisterPage from './pages/AdminRegisterPage';
import UserLoginPage from './pages/UserLoginPage';
import UserRegisterPage from './pages/UserRegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import ShopPage from './pages/ShopPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import ProfilePage from './pages/ProfilePage';
import ContactSupportPage from './pages/ContactSupportPage';
import AdminContactSettingsPage from './pages/AdminContactSettingsPage';
import AdminShopFiltersPage from './pages/AdminShopFiltersPage';
import FaqsPage from './pages/FaqsPage';
import ShippingPolicyPage from './pages/ShippingPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import BlogPage from './pages/BlogPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import { Toaster } from 'react-hot-toast';
import WorkWithUsPage from './pages/WorkWithUsPage';
import {
  clearSession,
  getSessionArea,
  loadSessionForPath,
  emptySession,
  loadSessionForRole,
  saveSession,
  SHARED_INFO_PATHS,
  USER_STORE_PATHS,
} from './utils/session';
import './styles/global.css';
import './styles/store-header.css';
import './styles/veirdo-shop.css';
import './styles/add-to-cart-dialog.css';
import './styles/landing.css';
import './styles/product-card.css';
import './styles/admin.css';
import './styles/admin-analytics.css';
import './styles/admin-orders.css';
import './styles/store-header.css';
import './styles/profile.css';
import './styles/contact-support.css';
import './styles/admin-settings.css';
import './styles/admin-shop-filters.css';
import './styles/info-pages.css';

const AUTH_PATHS = ['/login', '/admin/login', '/admin/register', '/user/login', '/user/register'];

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cartVersion, setCartVersion] = useState(0);
  const [sessionRev, setSessionRev] = useState(0);
  const [session, setSession] = useState(() => loadSessionForPath(location.pathname));

  useEffect(() => {
    setSession(loadSessionForPath(location.pathname));
    setSessionRev((v) => v + 1);
  }, [location.pathname]);

  useEffect(() => {
    if (!import.meta.hot) return undefined;
    const sync = () => setSession(loadSessionForPath(location.pathname));
    import.meta.hot.on('vite:afterUpdate', sync);
    return () => import.meta.hot.off('vite:afterUpdate', sync);
  }, [location.pathname]);

  const handleAuthSuccess = (user, token) => {
    const next = saveSession(user, token);
    setSession(next);
    setSessionRev((v) => v + 1);
  };

  const handleProfileUpdate = (profile) => {
    setSession((prev) => {
      if (!prev.user || prev.user.role !== 'user') return prev;
      const next = {
        ...prev,
        user: {
          ...prev.user,
          full_name: profile.full_name,
          phone: profile.phone,
          address: profile.address,
        },
      };
      saveSession(next.user, next.token);
      return next;
    });
  };

  const logout = (explicitRole) => {
    const area =
      typeof explicitRole === 'string'
        ? explicitRole
        : getSessionArea(location.pathname) ||
        (session.user?.role === 'admin' ? 'admin' : session.user?.role === 'user' ? 'user' : null);
    if (area) clearSession(area);
    else clearSession();
    setSession(emptySession());
    setSessionRev((v) => v + 1);
    sessionStorage.removeItem('shipping_address');
    if (area === 'admin') navigate('/admin/login', { replace: true });
    else if (area === 'user') navigate('/user/login', { replace: true });
    else navigate('/login', { replace: true });
  };

  const user = useMemo(() => session.user, [session.user]);
  const token = session.token;
  const isAuthScreen = AUTH_PATHS.includes(location.pathname);
  const isUserStore = user?.role === 'user' && USER_STORE_PATHS.includes(location.pathname);
  const isAdminArea =
    user?.role === 'admin' &&
    ((location.pathname.startsWith('/admin') && !AUTH_PATHS.includes(location.pathname)) ||
      SHARED_INFO_PATHS.includes(location.pathname));
  const showAppChrome = !isAuthScreen && token && user?.role;
  const bumpCart = () => setCartVersion((v) => v + 1);

  const adminLoginSession = useMemo(() => loadSessionForRole('admin'), [sessionRev]);
  const userLoginSession = useMemo(() => loadSessionForRole('user'), [sessionRev]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 2500,
          style: {
            background: '#16a34a',
            color: '#fff',
            borderRadius: '12px',
            padding: '14px 18px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
          },
        }}
      />
      <div className={`app-shell ${isUserStore || isAdminArea ? 'app-shell-store' : ''}`}>
        {showAppChrome && isUserStore && (
          <StoreHeader user={user} token={token} cartVersion={cartVersion} onLogout={logout} />
        )}
        {showAppChrome && isAdminArea && (
          <AdminHeader user={user} onLogout={logout} />
        )}
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/home" element={<LandingPage user={user} />} />
          <Route path="/login" element={<LoginHubPage />} />
          <Route
            path="/admin/login"
            element={
              <AdminLoginPage session={adminLoginSession} onAuthSuccess={handleAuthSuccess} />
            }
          />
          <Route
            path="/admin/register"
            element={<AdminRegisterPage onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/user/login"
            element={
              <UserLoginPage session={userLoginSession} onAuthSuccess={handleAuthSuccess} />
            }
          />
          <Route path="/user/register" element={<UserRegisterPage />} />
          <Route path="/auth/admin" element={<Navigate to="/admin/login" replace />} />
          <Route path="/auth/user" element={<Navigate to="/user/login" replace />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin" token={token} user={user}>
                <AdminAnalyticsPage token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute role="admin" token={token} user={user}>
                <AdminDashboard token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute role="admin" token={token} user={user}>
                <AdminOrdersPage token={token} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/contact-settings"
            element={
              <ProtectedRoute role="admin" token={token} user={user}>
                <AdminContactSettingsPage token={token} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/shop-filters"
            element={
              <ProtectedRoute role="admin" token={token} user={user}>
                <AdminShopFiltersPage token={token} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shop"
            element={
              <ProtectedRoute role="user" token={token} user={user}>
                <ShopPage token={token} user={user} onCartChange={bumpCart} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute role="user" token={token} user={user}>
                <CartPage token={token} onCartChange={bumpCart} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute role="user" token={token} user={user}>
                <OrdersPage token={token} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute role="user" token={token} user={user}>
                <CheckoutPage token={token} onCartChange={bumpCart} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/about"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <AboutPage token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute role="user" token={token} user={user}>
                <ProfilePage token={token} onProfileUpdate={handleProfileUpdate} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <ContactSupportPage token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faqs"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <FaqsPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shipping-policy"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <ShippingPolicyPage token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/refund-policy"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <RefundPolicyPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/blog"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <BlogPage token={token} user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <PrivacyPolicyPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/terms"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <TermsPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/work-with-us"
            element={
              <ProtectedRoute roles={['admin', 'user']} token={token} user={user}>
                <WorkWithUsPage user={user} />
              </ProtectedRoute>
            }
          />
          <Route path="/user" element={<Navigate to="/user/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
