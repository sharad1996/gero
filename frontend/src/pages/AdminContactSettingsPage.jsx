import { useEffect, useState } from 'react';
import AdminPageShell from '../components/AdminPageShell';
import { api } from '../services/api';
import '../styles/admin-settings.css';

const empty = { phone: '', email: '', addressText: '', supportHours: '', extraNote: '' };

function AdminContactSettingsPage({ token }) {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getAdminContact(token);
        const c = data.contact || {};
        setForm({
          phone: c.phone || '',
          email: c.email || '',
          addressText: c.address_text || '',
          supportHours: c.support_hours || '',
          extraNote: c.extra_note || '',
        });
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api.saveAdminContact(token, form);
      setMessage(data.message || 'Saved');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <AdminPageShell>
    <section className="admin-settings-page main-content">
      <h1 className="page-title">Store contact details</h1>
      <p className="page-lead">
        These details appear on your customers&apos; Contact / Support page (phone, email, address, hours).
      </p>
      {message && <p className="ok-text flash-msg">{message}</p>}
      {error && <p className="error-text flash-msg">{error}</p>}

      <form className="admin-settings-form" onSubmit={submit}>
        <label>
          Phone
          <input value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
        </label>
        <label>
          Support email
          <input type="email" value={form.email} onChange={set('email')} placeholder="support@yourstore.com" />
        </label>
        <label>
          Business address
          <textarea value={form.addressText} onChange={set('addressText')} rows={3} placeholder="Store / warehouse address" />
        </label>
        <label>
          Support hours
          <input value={form.supportHours} onChange={set('supportHours')} placeholder="Mon–Sat, 10 AM – 7 PM" />
        </label>
        <label>
          Extra note (optional)
          <textarea value={form.extraNote} onChange={set('extraNote')} rows={2} placeholder="e.g. WhatsApp only on weekdays" />
        </label>
        <button type="submit" style={{ width: "fit-content" }} className="primary-btn" disabled={busy}>
          {busy ? 'Saving…' : 'Save contact details '}
        </button>
      </form>
    </section>
    </AdminPageShell>
  );
}

export default AdminContactSettingsPage;
