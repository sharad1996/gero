import { useCallback, useEffect, useState } from 'react';
import AdminPageShell from '../components/AdminPageShell';
import { api } from '../services/api';
import { normalizeOrderItems } from '../utils/orderHelpers';
import { DEFAULT_RANGE } from '../utils/dateRange';
import '../styles/admin-orders.css';

function AdminOrdersPage({ token }) {
  const [orders, setOrders] = useState([]);
  const [from, setFrom] = useState(DEFAULT_RANGE.from);
  const [to, setTo] = useState(DEFAULT_RANGE.to);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminOrders(token, { from, to });
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [token, from, to]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  return (
    <AdminPageShell>
    <section className="admin-orders-page main-content">
      <h1 className="page-title">Customer Orders</h1>
      <p className="page-lead">See which user placed which order across your organization.</p>

      <div className="admin-orders-filters">
        <label>
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button type="button" className="primary-btn" onClick={load}>
          Apply filter
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={() => {
            setFrom('');
            setTo('');
          }}
        >
          Clear dates
        </button>
      </div>

      {error && <p className="error-text flash-msg">{error}</p>}
      {loading && <p className="muted">Loading orders…</p>}

      {!loading && !orders.length && (
        <div className="empty-orders"><p>No orders found for this period.</p></div>
      )}

      {!loading &&
        orders.map((order) => {
          const lines = normalizeOrderItems(order);
          return (
            <article key={order.id} className="admin-order-card">
              <div className="admin-order-head">
                <div className="admin-order-customer">
                  <strong>{order.customer_name}</strong>
                  <span>{order.customer_email}</span>
                </div>
                <div className="admin-order-meta">
                  <span>Order #{order.id}</span>
                  <span>{new Date(order.created_at).toLocaleString()}</span>
                  <span className="chip mini">{order.payment_method || '—'}</span>
                  <span className="order-total">₹ {Number(order.total_amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <p className="admin-order-address">
                <strong>Ship to:</strong> {order.shipping_address}
              </p>
              <div className="admin-order-items">
                {lines.map((line, idx) => (
                  <div key={`${order.id}-${idx}`} className="admin-order-item-row">
                    <span>
                      {line.category && <span className="chip">{line.category}</span>}
                      {line.title}
                    </span>
                    <span>
                      × {line.quantity} · ₹ {Number(line.line_total).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
    </section>
    </AdminPageShell>
  );
}

export default AdminOrdersPage;
