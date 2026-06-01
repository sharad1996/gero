const db = require('../config/db');
const { loadAndValidateCart, placeOrderFromCart } = require('../services/checkoutService');

const PAYMENT_METHODS = new Set(['cod']);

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
      message: 'paymentMethod must be: cod (online payment uses Razorpay checkout)',
    });
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const cartResult = await loadAndValidateCart(client, req.user.id, req.user.organizationId);
    if (cartResult.error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: cartResult.error });
    }

    const order = await placeOrderFromCart(
      client,
      {
        userId: req.user.id,
        organizationId: req.user.organizationId,
        address: String(address).trim(),
        paymentMethod,
        paymentStatus: 'pending',
      },
      cartResult
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Order placed successfully',
      order,
      paymentMethod,
      paymentStatus: 'pending',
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
         o.razorpay_order_id,
         o.razorpay_payment_id,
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
