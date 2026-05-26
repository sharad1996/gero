import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { DEFAULT_AVATAR_URL } from '../store/constants';
import StorePageShell from '../components/store/StorePageShell';
import '../styles/profile.css';
import '../styles/info-pages.css';

function ProfilePage({ token, onProfileUpdate }) {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: '', phone: '', address: '' });
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setError('');
    try {
      const data = await api.getMyProfile(token);
      const p = data.profile;
      setProfile(p);
      setForm({
        fullName: p.full_name || '',
        phone: p.phone || '',
        address: p.address || '',
      });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api.updateMyProfile(token, {
        fullName: form.fullName,
        phone: form.phone,
        address: form.address,
      });
      setProfile((prev) => ({ ...prev, ...data.profile }));
      setEditing(false);
      setMessage('Profile updated successfully');
      onProfileUpdate?.(data.profile);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!profile && !error) {
    return (
      <StorePageShell>
        <section className="profile-page">
          <p className="profile-loading">Loading profile…</p>
        </section>
      </StorePageShell>
    );
  }

  return (
    <StorePageShell>
    <section className="profile-page">
      <div className="profile-hero">
        <div className="profile-hero-inner">
          <div className="profile-avatar-wrap">
            <img src={DEFAULT_AVATAR_URL} alt="" className="profile-avatar" />
            <span className="profile-avatar-ring" aria-hidden="true" />
          </div>
          <div>
            <p className="profile-badge">My account</p>
            <h1>{profile?.full_name || 'Your Profile'}</h1>
            <p className="profile-org">{profile?.organization_name}</p>
          </div>
        </div>
      </div>

      <div className="profile-content">
        {message && <p className="profile-flash ok">{message}</p>}
        {error && <p className="profile-flash err">{error}</p>}

        <div className="profile-grid">
          <article className="profile-card">
            <div className="profile-card-head">
              <h2>Personal details</h2>
              {!editing && (
                <button type="button" className="profile-edit-btn" onClick={() => setEditing(true)}>
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <form className="profile-form" onSubmit={save}>
                <label>
                  Full name
                  <input
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Phone
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </label>
                <label>
                  Shipping address
                  <textarea
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    rows={4}
                    placeholder="Used at checkout and in your cart"
                  />
                </label>
                <div className="profile-form-actions">
                  <button type="button" className="profile-btn ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="profile-btn primary" disabled={busy}>
                    {busy ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            ) : (
              <dl className="profile-details">
                <div>
                  <dt>Email</dt>
                  <dd>{profile?.email}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{profile?.phone || '—'}</dd>
                </div>
                <div>
                  <dt>Shipping address</dt>
                  <dd>{profile?.address || 'Not set yet — add one for faster checkout'}</dd>
                </div>
                <div>
                  <dt>Member since</dt>
                  <dd>
                    {profile?.created_at
                      ? new Date(profile.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '—'}
                  </dd>
                </div>
              </dl>
            )}
          </article>

          <aside className="profile-side-card">
            <h3>Quick links</h3>
            <Link to="/orders">View orders</Link>
            <Link to="/cart">Go to cart</Link>
            <Link to="/contact">Contact support</Link>
          </aside>
        </div>
      </div>
    </section>
    </StorePageShell>
  );
}

export default ProfilePage;
