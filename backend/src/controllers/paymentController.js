const db = require('../config/db');
const { loadAndValidateCart, placeOrderFromCart } = require('../services/checkoutService');
const {
  assertRazorpayConfigured,
  getRazorpayInstance,
  verifyPaymentSignature,
  rupeesToPaise,
} = require('../utils/razorpay');

const createRazorpayOrder = async (req, res) => {
  const { address } = req.body;

  if (!address || !String(address).trim()) {
    return res.status(400).json({ message: 'Shipping address is required' });
  }

  try {
    assertRazorpayConfigured();
  } catch (err) {
    return res.status(503).json({ message: err.message });
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const cartResult = await loadAndValidateCart(client, req.user.id, req.user.organizationId);
    if (cartResult.error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: cartResult.error });
    }

    const { total } = cartResult;
    const amountPaise = rupeesToPaise(total);

    if (amountPaise < 100) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Order total must be at least ₹1 for online payment' });
    }

    const razorpay = getRazorpayInstance();
    const receipt = `cart_${req.user.id}_${Date.now()}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        user_id: String(req.user.id),
        organization_id: String(req.user.organizationId),
      },
    });

    await client.query(
      `INSERT INTO payment_sessions
       (user_id, organization_id, razorpay_order_id, amount_paise, amount_rupees, shipping_address, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
      [
        req.user.id,
        req.user.organizationId,
        razorpayOrder.id,
        amountPaise,
        total,
        String(address).trim(),
      ]
    );

    await client.query('COMMIT');

    return res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Could not create payment order', error: error.message });
  } finally {
    client.release();
  }
};

const verifyRazorpayPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Payment verification fields are required' });
  }

  try {
    assertRazorpayConfigured();
  } catch (err) {
    return res.status(503).json({ message: err.message });
  }

  if (!verifyPaymentSignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature })) {
    return res.status(400).json({ message: 'Invalid payment signature' });
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const sessionResult = await client.query(
      `SELECT * FROM payment_sessions
       WHERE razorpay_order_id = $1 AND user_id = $2 AND organization_id = $3
       FOR UPDATE`,
      [razorpay_order_id, req.user.id, req.user.organizationId]
    );

    if (!sessionResult.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Payment session not found' });
    }

    const session = sessionResult.rows[0];

    if (session.status === 'completed' && session.order_id) {
      const existing = await client.query('SELECT * FROM orders WHERE id = $1', [session.order_id]);
      await client.query('COMMIT');
      return res.json({
        message: 'Order already placed',
        order: existing.rows[0],
        paymentStatus: 'completed',
      });
    }

    if (session.status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Payment session is no longer valid' });
    }

    const cartResult = await loadAndValidateCart(client, req.user.id, req.user.organizationId);
    if (cartResult.error) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: cartResult.error });
    }

    if (Math.abs(Number(cartResult.total) - Number(session.amount_rupees)) > 0.01) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        message: 'Cart total changed since payment was initiated. Please try again.',
      });
    }

    const order = await placeOrderFromCart(
      client,
      {
        userId: req.user.id,
        organizationId: req.user.organizationId,
        address: session.shipping_address,
        paymentMethod: 'razorpay',
        paymentStatus: 'completed',
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      },
      cartResult
    );

    await client.query(
      `UPDATE payment_sessions
       SET status = 'completed', order_id = $1, razorpay_payment_id = $2, completed_at = NOW()
       WHERE id = $3`,
      [order.id, razorpay_payment_id, session.id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Payment successful. Order placed.',
      order,
      paymentMethod: 'razorpay',
      paymentStatus: 'completed',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return res.status(500).json({ message: 'Payment verification failed', error: error.message });
  } finally {
    client.release();
  }
};

module.exports = { createRazorpayOrder, verifyRazorpayPayment };
