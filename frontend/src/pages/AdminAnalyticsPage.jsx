import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AdminPageShell from '../components/AdminPageShell';
import { api } from '../services/api';
import { DEFAULT_RANGE, getPresetRange } from '../utils/dateRange';
import '../styles/admin-analytics.css';

const PIE_COLORS = ['#ff9900', '#007185', '#232f3e', '#e47911', '#067d62', '#cc0c39'];

const formatInr = (n) => `₹ ${Number(n).toLocaleString('en-IN')}`;

function AdminAnalyticsPage({ token, user }) {
  const [from, setFrom] = useState(DEFAULT_RANGE.from);
  const [to, setTo] = useState(DEFAULT_RANGE.to);
  const [activePreset, setActivePreset] = useState('30');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getAdminAnalytics(token, { from, to });
      setData(result);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [token, from, to]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  const applyPreset = (days, key) => {
    if (key === 'all') {
      setFrom('');
      setTo('');
      setActivePreset('all');
      return;
    }
    const range = getPresetRange(days);
    setFrom(range.from);
    setTo(range.to);
    setActivePreset(key);
  };

  const summary = data?.summary;

  return (
    <AdminPageShell>
    <section className="analytics-page main-content">
      <h1 className="page-title">Analytics Dashboard</h1>
      <p className="page-lead">
        Welcome, {user?.full_name}. Track sales, revenue, and trends for your organization.
      </p>

      <div className="analytics-filters">
        <label>
          From
          <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setActivePreset(''); }} />
        </label>
        <label>
          To
          <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setActivePreset(''); }} />
        </label>
        <button type="button" className="primary-btn" onClick={load}>
          Apply filter
        </button>
        <div className="analytics-presets">
          <span className="muted small" style={{ width: '100%', marginBottom: '0.25rem' }}>Quick range</span>
          {[
            { key: '7', days: 7, label: '7 days' },
            { key: '30', days: 30, label: '30 days' },
            { key: '90', days: 90, label: '90 days' },
            { key: 'all', label: 'All time' },
          ].map((p) => (
            <button
              key={p.key}
              type="button"
              className={`preset-btn ${activePreset === p.key ? 'active' : ''}`}
              onClick={() => (p.key === 'all' ? applyPreset(0, 'all') : applyPreset(p.days, p.key))}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error-text flash-msg">{error}</p>}

      {loading && <p className="muted">Loading analytics…</p>}

      {!loading && summary && (
        <>
          <div className="stat-cards">
            <div className="stat-card accent">
              <div className="stat-card-label">Total revenue</div>
              <div className="stat-card-value revenue">{formatInr(summary.totalRevenue)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">Orders</div>
              <div className="stat-card-value">{summary.totalOrders}</div>
            </div>
            <div className="stat-card teal">
              <div className="stat-card-label">Items sold</div>
              <div className="stat-card-value">{summary.totalItemsSold}</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-label">Customers</div>
              <div className="stat-card-value">{summary.totalCustomers}</div>
            </div>
          </div>

          <div className="charts-grid">
            <div className="chart-panel wide">
              <h3>Revenue over time</h3>
              {data.revenueByDay?.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={data.revenueByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e3e6e6" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip formatter={(v) => formatInr(v)} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#ff9900" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="orders" name="Orders" stroke="#007185" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-empty">No orders in this date range</div>
              )}
            </div>

            <div className="chart-panel">
              <h3>Sales by category</h3>
              {data.salesByCategory?.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={data.salesByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e3e6e6" />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v, name) => (name === 'revenue' ? formatInr(v) : v)} />
                    <Bar dataKey="revenue" name="Revenue" fill="#ff9900" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-empty">No category data</div>
              )}
            </div>

            <div className="chart-panel">
              <h3>Payment methods</h3>
              {data.paymentBreakdown?.length ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={data.paymentBreakdown}
                      dataKey="revenue"
                      nameKey="payment_method"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={({ payment_method, percent }) =>
                        `${payment_method} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {data.paymentBreakdown.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatInr(v)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-empty">No payment data</div>
              )}
            </div>

            <div className="chart-panel wide">
              <h3>Top products by revenue</h3>
              {data.topProducts?.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.topProducts} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e3e6e6" />
                    <XAxis type="number" tickFormatter={(v) => `₹${v}`} />
                    <YAxis type="category" dataKey="title" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => formatInr(v)} />
                    <Bar dataKey="revenue" name="Revenue" fill="#007185" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-empty">No product sales yet</div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
    </AdminPageShell>
  );
}

export default AdminAnalyticsPage;
