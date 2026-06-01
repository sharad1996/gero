import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { PAYMENT_OPTIONS } from '../constants/paymentOptions';
import { loadRazorpayScript, openRazorpayCheckout } from '../utils/razorpayCheckout';
import '../styles/checkout.css';

const ADDRESS_KEY = 'shipping_address';
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

function CheckoutPage({ token, onCartChange }) {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 });
  const [profile, setProfile] = useState(null);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      try {
        const profileData = await api.getMyProfile(token);
        setProfile(profileData.profile || null);
        const profileAddr = profileData.profile?.address;
        const stored = sessionStorage.getItem(ADDRESS_KEY);
        setAddress(profileAddr || stored || '');
      } catch {
        setAddress(sessionStorage.getItem(ADDRESS_KEY) || '');
      }
      try {
        const data = await api.getCart(token);
        setCart({ items: data.items || [], total: data.total ?? 0, count: data.count ?? 0 });
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [token]);

  const finishOrder = (data) => {
    sessionStorage.setItem(ADDRESS_KEY, address.trim());
    setMessage(data.message || 'Order placed successfully');
    onCartChange?.();
    setTimeout(() => navigate('/orders'), 800);
  };

  const handleCodCheckout = async () => {
    const data = await api.checkout(token, { address: address.trim(), paymentMethod: 'cod' });
    finishOrder(data);
  };

  const handleRazorpayCheckout = async () => {
    if (!RAZORPAY_KEY_ID) {
      throw new Error('Razorpay Key ID missing. Add VITE_RAZORPAY_KEY_ID to frontend/.env');
    }

    await loadRazorpayScript();

    const orderData = await api.createRazorpayOrder(token, { address: address.trim() });
    const keyId = orderData.keyId || RAZORPAY_KEY_ID;

    const paymentIds = await openRazorpayCheckout({
      keyId,
      razorpayOrderId: orderData.razorpayOrderId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: profile?.organization_name || 'Store',
      description: `Order · ${cart.count} item(s)`,
      prefill: {
        name: profile?.full_name || '',
        email: profile?.email || '',
        contact: profile?.phone || '',
      },
    });

    const data = await api.verifyRazorpayPayment(token, paymentIds);
    finishOrder(data);
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!address.trim()) {
      setError('Shipping address is required');
      return;
    }
    if (!cart.items.length) {
      setError('Your cart is empty');
      return;
    }
    setBusy(true);
    try {
      if (paymentMethod === 'razorpay') {
        await handleRazorpayCheckout();
      } else {
        await handleCodCheckout();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!cart.items.length && !message) {
    return (
      <section className="checkout-page main-content">
        <h1 className="page-title">Checkout</h1>
        <p className="muted">Your cart is empty. <Link to="/shop">Go to shop</Link></p>
      </section>
    );
  }

  return (
    <section className="checkout-page main-content">
      <h1 className="page-title">Payment</h1>
      <p className="page-lead">
        Pay online securely with Razorpay, or choose cash on delivery.
      </p>
      {message && <p className="ok-text flash-msg">{message}</p>}
      {error && <p className="error-text flash-msg">{error}</p>}

      <form className="checkout-layout" onSubmit={handleCheckout}>
        <div className="checkout-panel">
          <h3>Payment method</h3>
          <fieldset className="payment-fieldset">
            <legend className="sr-only">Payment method</legend>
            {PAYMENT_OPTIONS.map((opt) => (
              <label key={opt.value} className={`payment-option ${paymentMethod === opt.value ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="pay"
                  value={opt.value}
                  checked={paymentMethod === opt.value}
                  onChange={() => setPaymentMethod(opt.value)}
                />
                <div>
                  <span className="payment-label">{opt.label}</span>
                  <span className="muted small">{opt.hint}</span>
                </div>
              </label>
            ))}
          </fieldset>
          {paymentMethod === 'razorpay' && !RAZORPAY_KEY_ID && (
            <p className="error-text small">
              Add <code>VITE_RAZORPAY_KEY_ID</code> in <code>frontend/.env</code> (see .env.example).
            </p>
          )}
          <label htmlFor="checkout-address">Delivery address</label>
          <textarea
            id="checkout-address"
            className="address-input"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Full address"
          />
          <p className="muted small">
            <Link to="/profile">Edit saved address in profile</Link>
          </p>
        </div>

        <aside className="checkout-panel">
          <h3>Order summary</h3>
          <ul className="muted small" style={{ paddingLeft: '1.1rem', margin: '0 0 1rem' }}>
            {cart.items.map((line) => (
              <li key={line.productId}>
                {line.title} × {line.quantity}
              </li>
            ))}
          </ul>
          <div className="checkout-total-box">
            <div className="row">
              <span>Items</span>
              <span>{cart.count}</span>
            </div>
            <div className="row grand">
              <span>Total</span>
              <strong>₹ {cart.total.toLocaleString('en-IN')}</strong>
            </div>
          </div>
          <div className="checkout-actions">
            <Link to="/cart" className="secondary-btn">
              Back to cart
            </Link>
            <button type="submit" className="primary-btn" disabled={busy}>
              {busy
                ? 'Processing…'
                : paymentMethod === 'razorpay'
                  ? 'Pay with Razorpay'
                  : 'Place order'}
            </button>
          </div>
        </aside>
      </form>
    </section>
  );
}

export default CheckoutPage;
