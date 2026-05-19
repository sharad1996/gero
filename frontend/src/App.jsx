import { useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import StoreHeader from './components/store/StoreHeader';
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
import './styles/global.css';
import './styles/header.css';
import './styles/landing.css';
import './styles/product-card.css';
import './styles/admin.css';
import './styles/admin-analytics.css';
import './styles/admin-orders.css';
import './styles/store-header.css';

const AUTH_PATHS = ['/login', '/admin/login', '/admin/register', '/user/login', '/user/register'];
const USER_STORE_PATHS = ['/shop', '/cart', '/orders', '/checkout', '/about'];

function App() {
  const location = useLocation();
  const [cartVersion, setCartVersion] = useState(0);
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('multi_org_session');
    return saved ? JSON.parse(saved) : { token: '', user: null };
  });

  const handleAuthSuccess = (user, token) => {
    const newSession = { user, token };
    setSession(newSession);
    localStorage.setItem('multi_org_session', JSON.stringify(newSession));
  };

  const logout = () => {
    setSession({ token: '', user: null });
    localStorage.removeItem('multi_org_session');
    sessionStorage.removeItem('shipping_address');
  };

  const user = useMemo(() => session.user, [session.user]);
  const isAuthScreen = AUTH_PATHS.includes(location.pathname);
  const isUserStore = user?.role === 'user' && USER_STORE_PATHS.includes(location.pathname);
  const bumpCart = () => setCartVersion((v) => v + 1);

  return (
    <div className={`app-shell ${isUserStore ? 'app-shell-store' : ''}`}>
      {!isAuthScreen && isUserStore && (
        <StoreHeader user={user} token={session.token} cartVersion={cartVersion} onLogout={logout} />
      )}
      {!isAuthScreen && !isUserStore && (
        <Header user={user} token={session.token} cartVersion={cartVersion} onLogout={logout} />
      )}
      <Routes>
        <Route path="/" element={<LandingPage user={user} />} />
        <Route path="/login" element={<LoginHubPage />} />
        <Route path="/admin/login" element={<AdminLoginPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/admin/register" element={<AdminRegisterPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/user/login" element={<UserLoginPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/user/register" element={<UserRegisterPage />} />
        <Route path="/auth/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/auth/user" element={<Navigate to="/user/login" replace />} />
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" replace />}
        />
        <Route
          path="/admin/dashboard"
          element={
            user?.role === 'admin' ? (
              <AdminAnalyticsPage token={session.token} user={user} />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route
          path="/admin/products"
          element={
            user?.role === 'admin' ? (
              <AdminDashboard token={session.token} user={user} />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route
          path="/admin/orders"
          element={
            user?.role === 'admin' ? (
              <AdminOrdersPage token={session.token} />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route
          path="/shop"
          element={
            user?.role === 'user' ? (
              <ShopPage token={session.token} user={user} onCartChange={bumpCart} />
            ) : (
              <Navigate to="/user/login" replace />
            )
          }
        />
        <Route
          path="/cart"
          element={
            user?.role === 'user' ? (
              <CartPage token={session.token} onCartChange={bumpCart} />
            ) : (
              <Navigate to="/user/login" replace />
            )
          }
        />
        <Route
          path="/orders"
          element={
            user?.role === 'user' ? (
              <OrdersPage token={session.token} />
            ) : (
              <Navigate to="/user/login" replace />
            )
          }
        />
        <Route
          path="/checkout"
          element={
            user?.role === 'user' ? (
              <CheckoutPage token={session.token} onCartChange={bumpCart} />
            ) : (
              <Navigate to="/user/login" replace />
            )
          }
        />
        <Route
          path="/about"
          element={
            user?.role === 'user' ? (
              <AboutPage token={session.token} user={user} />
            ) : (
              <Navigate to="/user/login" replace />
            )
          }
        />
        <Route path="/user" element={<Navigate to="/shop" replace />} />
      </Routes>
    </div>
  );
}

export default App;
