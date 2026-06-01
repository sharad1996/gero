const db = require('../config/db');

const normalizeSize = (size) => (size ? String(size).trim().toUpperCase() : '');

const getCart = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.id AS cart_row_id, c.quantity, c.product_id, c.selected_size,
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
      selectedSize: row.selected_size || '',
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
  const { productId, quantity = 1, selectedSize } = req.body;

  if (!productId) {
    return res.status(400).json({ message: 'productId is required' });
  }

  const qty = Math.max(1, Number(quantity) || 1);
  const size = normalizeSize(selectedSize);

  try {
    const productResult = await db.query(
      'SELECT id, organization_id, stock, price, product_type, sizes FROM products WHERE id = $1',
      [productId]
    );

    if (!productResult.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = productResult.rows[0];

    if (product.organization_id !== req.user.organizationId) {
      return res.status(403).json({ message: 'Product is not from your organization' });
    }

    const type = String(product.product_type || '').toLowerCase();
    const isClothes =
      type.includes('cloth') ||
      type.includes('apparel') ||
      type.includes('fashion') ||
      type.includes('wear');

    if (isClothes) {
      if (!size) {
        return res.status(400).json({ message: 'Please select a size' });
      }
      const availableSizes = (product.sizes || []).map((s) => String(s).trim().toUpperCase());
      if (availableSizes.length && !availableSizes.includes(size)) {
        return res.status(400).json({ message: 'Selected size is not available' });
      }
    }

    const existing = await db.query(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 AND selected_size = $3',
      [req.user.id, productId, size]
    );

    let nextQty = qty;
    if (existing.rows.length) {
      nextQty = existing.rows[0].quantity + qty;
    }

    if (nextQty > product.stock) {
      return res.status(400).json({ message: 'Not enough stock for this quantity' });
    }

    await db.query(
      `INSERT INTO cart_items (user_id, organization_id, product_id, quantity, selected_size)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, product_id, selected_size)
       DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()`,
      [req.user.id, req.user.organizationId, productId, nextQty, size]
    );

    return res.status(201).json({ message: 'Added to cart' });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({
        message:
          'Cart schema needs migration. Run backend/sql/migration_product_variants_cart_size.sql',
      });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  const { productId } = req.params;
  const { quantity, selectedSize } = req.body;
  const size = normalizeSize(selectedSize);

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
       WHERE user_id = $2 AND product_id = $3 AND organization_id = $4 AND selected_size = $5
       RETURNING *`,
      [qty, req.user.id, productId, req.user.organizationId, size]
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
  const size = normalizeSize(req.query.selectedSize);

  try {
    const removed = await db.query(
      `DELETE FROM cart_items
       WHERE user_id = $1 AND product_id = $2 AND organization_id = $3 AND selected_size = $4
       RETURNING id`,
      [req.user.id, productId, req.user.organizationId, size]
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
