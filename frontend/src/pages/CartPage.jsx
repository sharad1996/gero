import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { getProductImageUrl } from '../utils/productImage';
import '../styles/cart.css';

const ADDRESS_KEY = 'shipping_address';

function CartPage({ token, onCartChange }) {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 });
  const [address, setAddress] = useState(() => sessionStorage.getItem(ADDRESS_KEY) || '');
  const [error, setError] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getMyProfile(token);
        const saved = data.profile?.address;
        if (saved) {
          setAddress(saved);
          sessionStorage.setItem(ADDRESS_KEY, saved);
        }
      } catch {
        /* use session/local fallback */
      }
    })();
  }, [token]);

  const loadCart = async () => {
    try {
      const data = await api.getCart(token);
      setCart({ items: data.items || [], total: data.total ?? 0, count: data.count ?? 0 });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) loadCart();
  }, [token]);

  const notify = () => {
    loadCart();
    onCartChange?.();
  };

  const handleQtyChange = async (line, nextQty) => {
    setError('');
    const q = Math.max(1, Number(nextQty));
    try {
      await api.updateCartItem(token, line.productId, q, line.selectedSize || '');
      notify();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemove = async (line) => {
    setError('');
    try {
      await api.removeCartItem(token, line.productId, line.selectedSize || '');
      notify();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveAddressToProfile = async () => {
    if (!address.trim()) return false;
    setSavingAddress(true);
    try {
      const data = await api.getMyProfile(token);
      await api.updateMyProfile(token, {
        fullName: data.profile.full_name,
        phone: data.profile.phone || '',
        address: address.trim(),
      });
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSavingAddress(false);
    }
  };

  const goToCheckout = async () => {
    if (!address.trim()) {
      setError('Please enter your shipping address');
      return;
    }
    sessionStorage.setItem(ADDRESS_KEY, address.trim());
    await saveAddressToProfile();
    navigate('/checkout');
  };

  return (
    <section className="cart-page main-content">
      <h1 className="page-title">Shopping Cart</h1>
      <p className="page-lead">Review items before checkout. Prices update as you change quantities.</p>
      {error && <p className="error-text flash-msg">{error}</p>}

      {!cart.items.length ? (
        <div className="empty-cart-msg">
          <p>Your cart is empty.</p>
          <Link to="/shop">Continue shopping →</Link>
        </div>
      ) : (
        <div className="cart-page-layout">
          <div className="cart-items-panel">
            <ul className="cart-lines">
              {cart.items.map((line) => (
                <li key={line.cartRowId || `${line.productId}-${line.selectedSize || ''}`} className="cart-line">
                  <img
                    className="cart-line-img"
                    src={getProductImageUrl({ image_urls: line.image_urls || (line.image_url ? [line.image_url] : []) })}
                    alt={line.title}
                  />
                  <div className="cart-line-info">
                    <strong>{line.title}</strong>
                    {line.selectedSize ? (
                      <span className="muted small">Size: {line.selectedSize}</span>
                    ) : null}
                    <span className="cart-line-price">₹ {line.price.toLocaleString('en-IN')}</span>
                    <span className="muted small">
                      Qty:{' '}
                      <input
                        type="number"
                        min={1}
                        max={line.stock}
                        className="qty-input"
                        value={line.quantity}
                        onChange={(e) => handleQtyChange(line, e.target.value)}
                      />
                      {' '}= ₹ {line.lineTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button type="button" className="icon-btn-remove" onClick={() => handleRemove(line)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <aside className="cart-summary-panel">
            <h3>Order summary</h3>
            <label htmlFor="address">Shipping address</label>
            <textarea
              id="address"
              className="address-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => {
                if (address.trim()) {
                  sessionStorage.setItem(ADDRESS_KEY, address.trim());
                  saveAddressToProfile();
                }
              }}
              placeholder="Full delivery address (saved to your profile)"
            />
            <p className="muted small">
              <Link to="/profile">Update in profile</Link> — same address is used here and at checkout.
            </p>
            <div className="cart-summary-row">
              <span>Items ({cart.count})</span>
              <span>{cart.count}</span>
            </div>
            <div className="cart-summary-row total">
              <span>Subtotal</span>
              <strong>₹ {cart.total.toLocaleString('en-IN')}</strong>
            </div>
            <button type="button" className="primary-btn checkout-trigger" onClick={goToCheckout} disabled={savingAddress}>
              {savingAddress ? 'Saving…' : 'Proceed to payment'}
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}

export default CartPage;
