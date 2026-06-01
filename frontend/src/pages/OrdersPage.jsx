import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { PAYMENT_LABELS } from '../constants/paymentOptions';
import { normalizeOrderItems } from '../utils/orderHelpers';
import '../styles/orders.css';

function paymentMethodLabel(method) {
  return PAYMENT_LABELS[method] || method || '—';
}

function paymentStatusLabel(status) {
  if (status === 'completed') return 'Paid';
  if (status === 'pending') return 'Pending';
  return status || '—';
}

function OrdersPage({ token }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getMyOrders(token);
        setOrders(data.orders);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [token]);

  return (
    <section className="orders-page main-content">
      <h1 className="page-title">Your Orders</h1>
      <p className="page-lead">Track past purchases, payment method, and order totals.</p>
      {error && <p className="error-text flash-msg">{error}</p>}

      {!orders.length ? (
        <div className="empty-orders">
          <p>No orders yet.</p>
          <Link to="/shop" className="primary-btn" style={{ marginTop: '1rem', display: 'inline-flex' }}>
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const lines = normalizeOrderItems(order);
            return (
              <article key={order.id} className="order-card">
                <div className="order-card-header">
                  <span className="order-id">Order #{order.id}</span>
                  <span className="muted small">{new Date(order.created_at).toLocaleString()}</span>
                  <span className="chip mini">{paymentMethodLabel(order.payment_method)}</span>
                  <span className={`chip mini status-${order.payment_status || 'unknown'}`}>
                    {paymentStatusLabel(order.payment_status)}
                  </span>
                </div>
                {order.razorpay_payment_id && (
                  <p className="muted small order-payment-ref">
                    Payment ref: {order.razorpay_payment_id}
                  </p>
                )}
                <div className="order-lines">
                  {lines.map((line, idx) => (
                    <div key={`${order.id}-${idx}`} className="order-line-row">
                      <span>{line.title}</span>
                      <span>
                        × {line.quantity} · ₹ {Number(line.line_total).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="order-total-row">
                  <span>Total</span>
                  <strong>₹ {Number(order.total_amount).toLocaleString('en-IN')}</strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default OrdersPage;
