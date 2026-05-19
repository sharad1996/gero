const db = require('../config/db');

const PAYMENT_METHODS = new Set(['cod', 'card_demo', 'upi_demo']);

const createOrder = async (req, res) => {
  const { productId, quantity, address } = req.body;

  if (!productId || !quantity || !address) {
    return res.status(400).json({ message: 'Product, quantity and address are required' });
  }

  try {
    const productResult = await db.query(
      'SELECT id, organization_id, title, price, stock FROM products WHERE id = $1',
      [productId]
    );

    if (!productResult.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = productResult.rows[0];

    if (product.organization_id !== req.user.organizationId) {
      return res.status(403).json({ message: 'Cannot purchase product from another organization' });
    }

    if (Number(quantity) > product.stock) {
      return res.status(400).json({ message: 'Insufficient stock available' });
    }

    const totalAmount = Number(product.price) * Number(quantity);

    const orderInsert = await db.query(
      `INSERT INTO orders
       (organization_id, user_id, product_id, quantity, total_amount, shipping_address, status, payment_method, payment_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        req.user.organizationId,
        req.user.id,
        product.id,
        Number(quantity),
        totalAmount,
        address,
        'placed',
        'direct_buy',
        'completed',
      ]
    );

    const orderId = orderInsert.rows[0].id;

    await db.query(
      `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
       VALUES ($1, $2, $3, $4, $5)`,
      [orderId, product.id, Number(quantity), Number(product.price), totalAmount]
    );

    await db.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [Number(quantity), product.id]);

    return res.status(201).json({ message: 'Order placed successfully', order: orderInsert.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const checkoutFromCart = async (req, res) => {
  const { address, paymentMethod } = req.body;

  if (!address || !String(address).trim()) {
    return res.status(400).json({ message: 'Shipping address is required' });
  }

  if (!paymentMethod || !PAYMENT_METHODS.has(paymentMethod)) {
    return res.status(400).json({
      message: 'paymentMethod must be one of: cod, card_demo, upi_demo',
    });
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const cart = await client.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock, p.organization_id, p.title
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1 AND c.organization_id = $2
       FOR UPDATE OF p`,
      [req.user.id, req.user.organizationId]
    );

    if (!cart.rows.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let total = 0;
    const lines = [];

    for (const row of cart.rows) {
      if (Number(row.organization_id) !== Number(req.user.organizationId)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Invalid cart item' });
      }
      if (Number(row.quantity) > Number(row.stock)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: `Insufficient stock for ${row.title}` });
      }
      const unit = Number(row.price);
      const lineTotal = unit * Number(row.quantity);
      total += lineTotal;
      lines.push({
        product_id: row.product_id,
        quantity: Number(row.quantity),
        unit_price: unit,
        line_total: lineTotal,
      });
    }

    const paymentStatus = 'completed';

    const firstLine = lines[0];
    const totalQty = lines.reduce((sum, l) => sum + l.quantity, 0);

    const orderInsert = await client.query(
      `INSERT INTO orders
       (organization_id, user_id, product_id, quantity, total_amount, shipping_address, status, payment_method, payment_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        req.user.organizationId,
        req.user.id,
        firstLine.product_id,
        totalQty,
        total,
        String(address).trim(),
        'placed',
        paymentMethod,
        paymentStatus,
      ]
    );

    const orderId = orderInsert.rows[0].id;

    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, line.product_id, line.quantity, line.unit_price, line.line_total]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
        line.quantity,
        line.product_id,
      ]);
    }

    await client.query('DELETE FROM cart_items WHERE user_id = $1 AND organization_id = $2', [
      req.user.id,
      req.user.organizationId,
    ]);

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Order placed successfully',
      order: orderInsert.rows[0],
      paymentMethod,
      paymentStatus,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    client.release();
  }
};

const listMyOrders = async (req, res) => {
  try {
    const orders = await db.query(
      `SELECT
         o.id,
         o.created_at,
         o.shipping_address,
         o.status,
         o.payment_method,
         o.payment_status,
         o.total_amount,
         COALESCE(
           json_agg(
             json_build_object(
               'product_id', oi.product_id,
               'quantity', oi.quantity,
               'unit_price', oi.unit_price,
               'line_total', oi.line_total,
               'title', p.title,
               'image_urls', p.image_urls
             )
             ORDER BY oi.id
           ) FILTER (WHERE oi.id IS NOT NULL),
           '[]'::json
         ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.user_id = $1 AND o.organization_id = $2
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.user.id, req.user.organizationId]
    );

    return res.json({ orders: orders.rows });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createOrder, checkoutFromCart, listMyOrders };
