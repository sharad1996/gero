import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import StorePageShell from '../components/store/StorePageShell';
import '../styles/contact-support.css';
import '../styles/info-pages.css';

function ContactSupportPage({ token, user }) {
  const [contact, setContact] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    (async () => {
      setLoading(true);
      try {
        const data = await api.getContactInfo(token);
        setContact(data.contact);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const hasDetails =
    contact &&
    (contact.phone || contact.email || contact.address_text || contact.support_hours || contact.extra_note);

  return (
    <StorePageShell user={user}>
    <div className="contact-page">
      <header className="contact-hero">
        <p className="contact-eyebrow">We&apos;re here to help</p>
        <h1>Contact &amp; Support</h1>
        <p className="contact-lead">
          Questions about your order, returns, or products? Reach your store team using the details below.
        </p>
      </header>

      <div className="contact-body">
        {loading && <p className="contact-muted">Loading contact details…</p>}
        {error && <p className="contact-error">{error}</p>}

        {!loading && !error && (
          <div className="contact-grid">
            <section className="contact-card contact-card-main">
              <h2>Get in touch</h2>
              {!hasDetails ? (
                <p className="contact-muted">
                  Your store admin has not added contact details yet. Please check back later or visit your{' '}
                  <Link to="/profile">profile</Link>.
                </p>
              ) : (
                <ul className="contact-list">
                  {contact.phone && (
                    <li>
                      <span className="contact-icon" aria-hidden="true">
                        📞
                      </span>
                      <div>
                        <strong>Phone</strong>
                        <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                      </div>
                    </li>
                  )}
                  {contact.email && (
                    <li>
                      <span className="contact-icon" aria-hidden="true">
                        ✉️
                      </span>
                      <div>
                        <strong>Email</strong>
                        <a href={`mailto:${contact.email}`}>{contact.email}</a>
                      </div>
                    </li>
                  )}
                  {contact.address_text && (
                    <li>
                      <span className="contact-icon" aria-hidden="true">
                        📍
                      </span>
                      <div>
                        <strong>Address</strong>
                        <p>{contact.address_text}</p>
                      </div>
                    </li>
                  )}
                  {contact.support_hours && (
                    <li>
                      <span className="contact-icon" aria-hidden="true">
                        🕐
                      </span>
                      <div>
                        <strong>Support hours</strong>
                        <p>{contact.support_hours}</p>
                      </div>
                    </li>
                  )}
                </ul>
              )}
              {contact?.extra_note && (
                <div className="contact-note">
                  <h3>Note from your store</h3>
                  <p>{contact.extra_note}</p>
                </div>
              )}
            </section>

            <aside className="contact-card contact-card-side">
              <h3>Quick help</h3>
              <p>Track orders, update your shipping address, or manage your account from your profile.</p>
              <Link to="/orders" className="contact-link-btn">
                My orders
              </Link>
              <Link to="/profile" className="contact-link-btn secondary">
                Edit profile
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
    </StorePageShell>
  );
}

export default ContactSupportPage;
