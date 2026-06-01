import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { isTokenValid } from '../utils/session';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import '../styles/auth.css';

const initialLogin = { organizationCode: '', email: '', password: '' };

function AdminLoginPage({ onAuthSuccess, session }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginData, setLoginData] = useState(initialLogin);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const alreadyAdmin =
    session?.token && session?.user?.role === 'admin' && isTokenValid(session.token);

  if (alreadyAdmin) {
    const from = location.state?.from;
    const dest =
      from && typeof from === 'string' && from.startsWith('/admin') ? from : '/admin/dashboard';
    return <Navigate to={dest} replace />;
  }

  const submitLogin = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await api.adminLogin(loginData);
      onAuthSuccess({ ...result.user, role: 'admin' }, result.token);
      setMessage(result.message);
      const from = location.state?.from;
      navigate(
        from && typeof from === 'string' && from.startsWith('/admin') ? from : '/admin/dashboard'
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-card">
        <span className="auth-badge admin">Admin</span>
        <h2>Admin Login</h2>
        {location.state?.wrongRole && (
          <p className="error-text flash-msg">This page is for customers. Use user login to shop.</p>
        )}
        <p className="auth-form-lead">
          Sign in with your organization code and admin credentials to manage your catalog.
        </p>
        {message && <p className="ok-text flash-msg">{message}</p>}
        {error && <p className="error-text flash-msg">{error}</p>}
        <form className="auth-form" onSubmit={submitLogin}>
          <label htmlFor="admin-org">Organization code</label>
          <input
            id="admin-org"
            placeholder="e.g. my-store"
            value={loginData.organizationCode}
            onChange={(e) => setLoginData({ ...loginData, organizationCode: e.target.value })}
            required
          />
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            placeholder="admin@example.com"
            value={loginData.email}
            onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
            required
          />
          <label htmlFor="admin-pass">Password</label>
          <div className="password-wrapper">
            <input
              id="admin-pass"
              type={showPassword ? 'text' : 'password'}
              placeholder="Your password"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              required
            />
            <span
              className="password-toggle-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          <button type="submit">Sign in as Admin</button>
        </form>
        <p className="auth-footer-link">
          <Link to="/login">← Back to account options</Link>
        </p>
      </div>
    </div>
  );
}

export default AdminLoginPage;
