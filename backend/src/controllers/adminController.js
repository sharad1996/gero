const db = require('../config/db');

const parseDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return value;
};

const buildDateFilter = (fromDate, toDate, paramIndex) => {
  const clauses = [];
  const params = [];
  let idx = paramIndex;

  if (fromDate) {
    clauses.push(`o.created_at::date >= $${idx}`);
    params.push(fromDate);
    idx += 1;
  }
  if (toDate) {
    clauses.push(`o.created_at::date <= $${idx}`);
    params.push(toDate);
    idx += 1;
  }

  return { clause: clauses.length ? ` AND ${clauses.join(' AND ')}` : '', params, nextIndex: idx };
};

const listOrgOrders = async (req, res) => {
  const fromDate = parseDate(req.query.from);
  const toDate = parseDate(req.query.to);

  try {
    const orgId = req.user.organizationId;
    const { clause, params } = buildDateFilter(fromDate, toDate, 2);

    const result = await db.query(
      `SELECT
         o.id,
         o.created_at,
         o.shipping_address,
         o.status,
         o.payment_method,
         o.payment_status,
         o.total_amount,
         u.id AS user_id,
         u.full_name AS customer_name,
         u.email AS customer_email,
         COALESCE(
           json_agg(
             json_build_object(
               'product_id', oi.product_id,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'line_total', oi.line_total,
               'title', p.title,
               'category', p.category
             )
             ORDER BY oi.id
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items
       FROM orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.organization_id = $1${clause}
       GROUP BY o.id, u.id, u.full_name, u.email
       ORDER BY o.created_at DESC`,
      [orgId, ...params]
    );

    return res.json({ orders: result.rows });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAnalytics = async (req, res) => {
  const fromDate = parseDate(req.query.from);
  const toDate = parseDate(req.query.to);

  try {
    const orgId = req.user.organizationId;
    const { clause, params } = buildDateFilter(fromDate, toDate, 2);
    const baseParams = [orgId, ...params];

    const summaryResult = await db.query(
      `SELECT
         COUNT(DISTINCT o.id)::int AS total_orders,
         COALESCE(SUM(o.total_amount), 0)::float AS total_revenue,
         COUNT(DISTINCT o.user_id)::int AS total_customers
       FROM orders o
       WHERE o.organization_id = $1${clause}`,
      baseParams
    );

    const itemsResult = await db.query(
      `SELECT COALESCE(SUM(oi.quantity), 0)::int AS total_items_sold
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.organization_id = $1${clause}`,
      baseParams
    );

    const revenueByDay = await db.query(
      `SELECT
         TO_CHAR(o.created_at::date, 'YYYY-MM-DD') AS date,
         COALESCE(SUM(o.total_amount), 0)::float AS revenue,
         COUNT(*)::int AS orders
       FROM orders o
       WHERE o.organization_id = $1${clause}
       GROUP BY o.created_at::date
       ORDER BY o.created_at::date ASC`,
      baseParams
    );

    const salesByCategory = await db.query(
      `SELECT
         p.category,
         COALESCE(SUM(oi.line_total), 0)::float AS revenue,
         COALESCE(SUM(oi.quantity), 0)::int AS quantity
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       WHERE o.organization_id = $1${clause}
       GROUP BY p.category
       ORDER BY revenue DESC`,
      baseParams
    );

    const topProducts = await db.query(
      `SELECT
         p.title,
         COALESCE(SUM(oi.quantity), 0)::int AS quantity,
         COALESCE(SUM(oi.line_total), 0)::float AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       WHERE o.organization_id = $1${clause}
       GROUP BY p.id, p.title
       ORDER BY revenue DESC
       LIMIT 6`,
      baseParams
    );

    const paymentBreakdown = await db.query(
      `SELECT
         COALESCE(o.payment_method, 'unknown') AS payment_method,
         COUNT(*)::int AS count,
         COALESCE(SUM(o.total_amount), 0)::float AS revenue
       FROM orders o
       WHERE o.organization_id = $1${clause}
       GROUP BY o.payment_method
       ORDER BY revenue DESC`,
      baseParams
    );

    const summary = summaryResult.rows[0] || {};
    return res.json({
      summary: {
        totalOrders: summary.total_orders ?? 0,
        totalRevenue: Number(summary.total_revenue ?? 0),
        totalCustomers: summary.total_customers ?? 0,
        totalItemsSold: itemsResult.rows[0]?.total_items_sold ?? 0,
      },
      revenueByDay: revenueByDay.rows,
      salesByCategory: salesByCategory.rows,
      topProducts: topProducts.rows,
      paymentBreakdown: paymentBreakdown.rows,
      filters: { from: fromDate, to: toDate },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { listOrgOrders, getAnalytics };
