const db = require('../config/db');
const { mapProductRow } = require('../utils/productHelpers');

const getVariantSiblings = async (organizationId, variantGroupId) => {
  if (!variantGroupId) return [];

  const result = await db.query(
    `SELECT * FROM products
     WHERE organization_id = $1 AND variant_group_id = $2
     ORDER BY id ASC`,
    [organizationId, variantGroupId]
  );

  return result.rows.map(mapProductRow);
};

const attachVariantsToProducts = async (organizationId, products) => {
  const groupIds = [...new Set(products.map((p) => p.variant_group_id).filter(Boolean))];

  if (!groupIds.length) {
    return products.map((p) => ({ ...p, color_variants: [] }));
  }

  const variantsResult = await db.query(
    `SELECT * FROM products
     WHERE organization_id = $1 AND variant_group_id = ANY($2::int[])
     ORDER BY variant_group_id, id`,
    [organizationId, groupIds]
  );

  const byGroup = {};
  for (const row of variantsResult.rows) {
    const mapped = mapProductRow(row);
    if (!byGroup[row.variant_group_id]) byGroup[row.variant_group_id] = [];
    byGroup[row.variant_group_id].push(mapped);
  }

  return products.map((p) => ({
    ...p,
    color_variants: p.variant_group_id ? byGroup[p.variant_group_id] || [] : [],
  }));
};

const getProductDetail = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query(
      'SELECT * FROM products WHERE id = $1 AND organization_id = $2',
      [id, req.user.organizationId]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = mapProductRow(result.rows[0]);
    const colorVariants = product.variant_group_id
      ? await getVariantSiblings(req.user.organizationId, product.variant_group_id)
      : [product];

    return res.json({ product, color_variants: colorVariants });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createColorVariant = async (req, res) => {
  const { id } = req.params;
  const { title, description, price, originalPrice, bestPrice, badge, colorLabel } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: 'Title is required' });
  }
  if (!price && price !== 0) {
    return res.status(400).json({ message: 'Sale price is required' });
  }
  if (!colorLabel?.trim()) {
    return res.status(400).json({ message: 'Color name is required (e.g. Black, Navy)' });
  }

  try {
    const parentResult = await db.query(
      'SELECT * FROM products WHERE id = $1 AND organization_id = $2',
      [id, req.user.organizationId]
    );

    if (!parentResult.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const parent = parentResult.rows[0];
    const imageUrls = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const salePrice = Number(price);
    const mrp = originalPrice ? Number(originalPrice) : salePrice;
    const best = bestPrice ? Number(bestPrice) : Math.round(salePrice * 0.85 * 100) / 100;
    const label = colorLabel.trim();

    const client = await db.pool.connect();
    let groupId;
    let newProduct;

    try {
      await client.query('BEGIN');

      groupId = parent.variant_group_id;

      if (!groupId) {
        const group = await client.query(
          'INSERT INTO product_variant_groups (organization_id) VALUES ($1) RETURNING id',
          [req.user.organizationId]
        );
        groupId = group.rows[0].id;

        const parentLabel =
          parent.color_label ||
          (parent.colors?.length ? String(parent.colors[0]) : null) ||
          'Default';

        await client.query(
          `UPDATE products SET variant_group_id = $1, color_label = COALESCE(color_label, $2)
           WHERE id = $3`,
          [groupId, parentLabel, parent.id]
        );
      }

      const insert = await client.query(
        `INSERT INTO products
         (organization_id, product_type, title, description, category, price, stock, image_urls,
          original_price, best_price, rating, review_count, badge, sizes, colors, fabric,
          character_name, pattern_type, pattern_coverage, product_sub_type, is_sold_out, is_featured,
          variant_group_id, color_label)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
         RETURNING *`,
        [
          parent.organization_id,
          parent.product_type,
          title.trim(),
          description?.trim() || parent.description || '',
          parent.category,
          salePrice,
          parent.stock,
          imageUrls.length ? imageUrls : parent.image_urls,
          mrp,
          best,
          parent.rating,
          parent.review_count,
          badge?.trim() || null,
          parent.sizes,
          [label],
          parent.fabric,
          parent.character_name,
          parent.pattern_type,
          parent.pattern_coverage,
          parent.product_sub_type,
          parent.is_sold_out,
          false,
          groupId,
          label,
        ]
      );

      newProduct = insert.rows[0];
      await client.query('COMMIT');
    } catch (txError) {
      await client.query('ROLLBACK');
      throw txError;
    } finally {
      client.release();
    }

    const colorVariants = await getVariantSiblings(req.user.organizationId, groupId);

    return res.status(201).json({
      message: 'Color variant added',
      product: mapProductRow(newProduct),
      color_variants: colorVariants,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  attachVariantsToProducts,
  getProductDetail,
  createColorVariant,
};
