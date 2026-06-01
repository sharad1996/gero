import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import '../styles/auth.css';

const initial = {
  organizationName: '',
  organizationCode: '',
  productType: '',
  adminName: '',
  adminEmail: '',
  adminPassword: '',
};

function AdminRegisterPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await api.adminRegister(form);
      onAuthSuccess({ ...result.user, role: 'admin' }, result.token);
      setMessage(result.message);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="auth-page">
      <div className="auth-form-card">
        <span className="auth-badge admin">Admin</span>
        <h2>Create Organization</h2>
        <p className="auth-form-lead">
          Register your store, set a product type, and become the admin for your organization.
        </p>
        {message && <p className="ok-text flash-msg">{message}</p>}
        {error && <p className="error-text flash-msg">{error}</p>}
        <form className="auth-form" onSubmit={submit}>
          <label>Organization name</label>
          <input placeholder="My Fashion Store" value={form.organizationName} onChange={set('organizationName')} required />
          <label>Organization code</label>
          <input placeholder="my-fashion-store" value={form.organizationCode} onChange={set('organizationCode')} required />
          <label>Primary product type</label>
          <input placeholder="clothes, jewellery, electronics" value={form.productType} onChange={set('productType')} required />
          <label>Your full name</label>
          <input placeholder="Admin name" value={form.adminName} onChange={set('adminName')} required />
          <label>Email</label>
          <input type="email" placeholder="admin@example.com" value={form.adminEmail} onChange={set('adminEmail')} required />
          <label>Password</label>
          <div className="password-wrapper">
            <input type={showPassword ? 'text' : 'password'} placeholder="Strong password" value={form.adminPassword} onChange={set('adminPassword')} required />
            <span
              className="password-toggle-icon"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          <button type="submit">Create Admin Account</button>
        </form>
        <p className="auth-footer-link">
          Already have an account? <Link to="/admin/login">Admin Login</Link>
        </p>
        <p className="auth-footer-link">
          <Link to="/login">← Back to account options</Link>
        </p>
      </div>
    </div>
  );
}

export default AdminRegisterPage;
