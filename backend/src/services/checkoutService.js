/** Shared cart validation and order placement for COD and Razorpay flows. */

async function loadAndValidateCart(client, userId, organizationId) {
  const cart = await client.query(
    `SELECT c.product_id, c.quantity, p.price, p.stock, p.organization_id, p.title
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = $1 AND c.organization_id = $2
     FOR UPDATE OF p`,
    [userId, organizationId]
  );

  if (!cart.rows.length) {
    return { error: 'Cart is empty' };
  }

  let total = 0;
  const lines = [];

  for (const row of cart.rows) {
    if (Number(row.organization_id) !== Number(organizationId)) {
      return { error: 'Invalid cart item' };
    }
    if (Number(row.quantity) > Number(row.stock)) {
      return { error: `Insufficient stock for ${row.title}` };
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

  return { lines, total };
}

async function placeOrderFromCart(
  client,
  { userId, organizationId, address, paymentMethod, paymentStatus, razorpayOrderId, razorpayPaymentId },
  { lines, total }
) {
  const firstLine = lines[0];
  const totalQty = lines.reduce((sum, l) => sum + l.quantity, 0);

  const orderInsert = await client.query(
    `INSERT INTO orders
     (organization_id, user_id, product_id, quantity, total_amount, shipping_address,
      status, payment_method, payment_status, razorpay_order_id, razorpay_payment_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      organizationId,
      userId,
      firstLine.product_id,
      totalQty,
      total,
      String(address).trim(),
      'placed',
      paymentMethod,
      paymentStatus,
      razorpayOrderId || null,
      razorpayPaymentId || null,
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
    userId,
    organizationId,
  ]);

  return orderInsert.rows[0];
}

module.exports = { loadAndValidateCart, placeOrderFromCart };
