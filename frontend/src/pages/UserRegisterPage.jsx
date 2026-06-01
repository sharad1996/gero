import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import '../styles/auth.css';

const initial = {
  organizationCode: '',
  fullName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
};

function UserRegisterPage() {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false)

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await api.userRegister(form);
      setMessage(result.message);
      setForm(initial);
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="auth-page">
      <div className="auth-form-card">
        <span className="auth-badge user">Customer</span>
        <h2>User Registration</h2>
        <p className="auth-form-lead">
          Join your organization&apos;s store. You will only see products from your organization.
        </p>
        {message && <p className="ok-text flash-msg">{message}</p>}
        {error && <p className="error-text flash-msg">{error}</p>}
        <form className="auth-form" onSubmit={submit}>
          <label>Organization code</label>
          <input placeholder="Ask your store admin for this code" value={form.organizationCode} onChange={set('organizationCode')} required />
          <label>Full name</label>
          <input placeholder="Your name" value={form.fullName} onChange={set('fullName')} required />
          <label>Email</label>
          <input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          <label>Phone (optional)</label>
          <input placeholder="Phone number" value={form.phone} onChange={set('phone')} />
          <label>Shipping address (optional)</label>
          <textarea placeholder="Full delivery address" value={form.address} onChange={set('address')} rows={3} />
          <label>Password</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Choose a password"
              value={form.password}
              onChange={set('password')} required />
            <span
              className="password-toggle-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          <button type="submit">Create User Account</button>
        </form>
        <p className="auth-footer-link">
          Already registered? <Link to="/user/login">User Login</Link>
        </p>
        <p className="auth-footer-link">
          <Link to="/login">← Back to account options</Link>
        </p>
      </div>
    </div>
  );
}

export default UserRegisterPage;
