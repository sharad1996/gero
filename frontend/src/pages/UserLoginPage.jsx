import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { api } from '../services/api';
import { isTokenValid } from '../utils/session';
import '../styles/auth.css';

const initialLogin = { organizationCode: '', email: '', password: '' };

function UserLoginPage({ onAuthSuccess, session }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [loginData, setLoginData] = useState(initialLogin);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const alreadyUser =
    session?.token && session?.user?.role === 'user' && isTokenValid(session.token);

  if (alreadyUser) {
    const from = location.state?.from;
    const dest = from && typeof from === 'string' && !from.startsWith('/admin') ? from : '/shop';
    return <Navigate to={dest} replace />;
  }

  const submitLogin = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await api.userLogin(loginData);
      onAuthSuccess(result.user, result.token);
      setMessage(result.message);
      const from = location.state?.from;
      navigate(from && typeof from === 'string' && !from.startsWith('/admin') ? from : '/shop');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-form-card">
        <span className="auth-badge user">Customer</span>
        <h2>User Login</h2>
        {location.state?.wrongRole && (
          <p className="error-text flash-msg">Admin area only. Please use admin login for dashboard.</p>
        )}
        <p className="auth-form-lead">
          Sign in with your organization code to shop from your organization&apos;s catalog only.
        </p>
        {message && <p className="ok-text flash-msg">{message}</p>}
        {error && <p className="error-text flash-msg">{error}</p>}
        <form className="auth-form" onSubmit={submitLogin}>
          <label htmlFor="user-org">Organization code</label>
          <input
            id="user-org"
            placeholder="e.g. my-fashion-store"
            value={loginData.organizationCode}
            onChange={(e) => setLoginData({ ...loginData, organizationCode: e.target.value })}
            required
          />
          <label htmlFor="user-email">Email</label>
          <input
            id="user-email"
            type="email"
            placeholder="you@example.com"
            value={loginData.email}
            onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
            required
          />
          <label htmlFor="user-pass">Password</label>
          <div className="password-wrapper">
            <input
              id="user-pass"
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
          <button type="submit">Sign in &amp; Shop</button>
        </form>
        <p className="auth-footer-link">
          New customer? <Link to="/user/register">Register as User</Link>
        </p>
        <p className="auth-footer-link">
          <Link to="/login">← Back to account options</Link>
        </p>
      </div>
    </div>
  );
}

export default UserLoginPage;
