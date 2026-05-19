const db = require('../config/db');

const getCart = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.id AS cart_row_id, c.quantity, c.product_id,
              p.title, p.description, p.price, p.stock, p.image_urls, p.category, p.product_type
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1 AND c.organization_id = $2
       ORDER BY c.updated_at DESC`,
      [req.user.id, req.user.organizationId]
    );

    const items = result.rows.map((row) => ({
      cartRowId: row.cart_row_id,
      productId: row.product_id,
      quantity: row.quantity,
      title: row.title,
      description: row.description,
      price: Number(row.price),
      stock: row.stock,
      image_urls: row.image_urls,
      category: row.category,
      product_type: row.product_type,
      lineTotal: Number(row.price) * Number(row.quantity),
    }));

    const total = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const count = items.reduce((sum, i) => sum + i.quantity, 0);

    return res.json({ items, total, count });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ message: 'productId is required' });
  }

  const qty = Math.max(1, Number(quantity) || 1);

  try {
    const productResult = await db.query(
      'SELECT id, organization_id, stock, price FROM products WHERE id = $1',
      [productId]
    );

    if (!productResult.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = productResult.rows[0];

    if (product.organization_id !== req.user.organizationId) {
      return res.status(403).json({ message: 'Product is not from your organization' });
    }

    const existing = await db.query(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [req.user.id, productId]
    );

    let nextQty = qty;
    if (existing.rows.length) {
      nextQty = existing.rows[0].quantity + qty;
    }

    if (nextQty > product.stock) {
      return res.status(400).json({ message: 'Not enough stock for this quantity' });
    }

    await db.query(
      `INSERT INTO cart_items (user_id, organization_id, product_id, quantity)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()`,
      [req.user.id, req.user.organizationId, productId, nextQty]
    );

    return res.status(201).json({ message: 'Added to cart' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined || Number(quantity) < 1) {
    return res.status(400).json({ message: 'quantity must be at least 1' });
  }

  const qty = Math.floor(Number(quantity));

  try {
    const productResult = await db.query(
      'SELECT organization_id, stock FROM products WHERE id = $1',
      [productId]
    );

    if (!productResult.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (productResult.rows[0].organization_id !== req.user.organizationId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (qty > productResult.rows[0].stock) {
      return res.status(400).json({ message: 'Not enough stock' });
    }

    const updated = await db.query(
      `UPDATE cart_items SET quantity = $1, updated_at = NOW()
       WHERE user_id = $2 AND product_id = $3 AND organization_id = $4
       RETURNING *`,
      [qty, req.user.id, productId, req.user.organizationId]
    );

    if (!updated.rows.length) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    return res.json({ message: 'Cart updated', item: updated.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const removeCartItem = async (req, res) => {
  const { productId } = req.params;

  try {
    const removed = await db.query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 AND organization_id = $3 RETURNING id',
      [req.user.id, productId, req.user.organizationId]
    );

    if (!removed.rows.length) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    return res.json({ message: 'Removed from cart' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
};
