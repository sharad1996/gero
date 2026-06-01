const db = require('../config/db');
const { mapProductRow } = require('../utils/productHelpers');
const { attachVariantsToProducts } = require('./productVariantController');

const parseArrayField = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return value.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
};

const buildProductFilters = (query, startIndex = 2) => {
  const conditions = [];
  const params = [];
  let idx = startIndex;

  const addEq = (column, value) => {
    if (!value) return;
    conditions.push(`${column} = $${idx}`);
    params.push(value);
    idx += 1;
  };

  const addContains = (column, value) => {
    if (!value) return;
    conditions.push(`$${idx} = ANY(${column})`);
    params.push(value);
    idx += 1;
  };

  addEq('category', query.category);
  addContains('sizes', query.size);
  addContains('colors', query.color);
  addEq('fabric', query.fabric);
  addEq('character_name', query.character);
  addEq('pattern_type', query.pattern);
  addEq('pattern_coverage', query.patternCoverage);
  addEq('product_sub_type', query.productType);

  if (query.minPrice) {
    conditions.push(`price >= $${idx}`);
    params.push(Number(query.minPrice));
    idx += 1;
  }

  if (query.maxPrice) {
    conditions.push(`price <= $${idx}`);
    params.push(Number(query.maxPrice));
    idx += 1;
  }

  if (query.search) {
    conditions.push(`(title ILIKE $${idx} OR description ILIKE $${idx})`);
    params.push(`%${query.search}%`);
    idx += 1;
  }

  return { conditions, params, nextIndex: idx };
};

const sortClause = (sort) => {
  switch (sort) {
    case 'price_asc':
      return 'price ASC, created_at DESC';
    case 'price_desc':
      return 'price DESC, created_at DESC';
    case 'rating':
      return 'rating DESC NULLS LAST, review_count DESC, created_at DESC';
    case 'newest':
      return 'created_at DESC';
    case 'featured':
    default:
      return 'is_featured DESC, created_at DESC';
  }
};

const listProductsQuery = async (organizationId, query) => {
  const { conditions, params } = buildProductFilters(query, 2);
  const where = ['organization_id = $1', ...conditions].join(' AND ');
  const allParams = [organizationId, ...params];
  const orderBy = sortClause(query.sort);

  const products = await db.query(
    `SELECT * FROM products WHERE ${where} ORDER BY ${orderBy}`,
    allParams
  );

  return products.rows.map(mapProductRow);
};

const createProduct = async (req, res) => {
  const {
    title,
    description,
    category,
    price,
    stock,
    originalPrice,
    bestPrice,
    rating,
    reviewCount,
    badge,
    sizes,
    colors,
    fabric,
    characterName,
    patternType,
    patternCoverage,
    productSubType,
    isSoldOut,
    isFeatured,
    colorLabel,
  } = req.body;

  if (!title || !category || !price) {
    return res.status(400).json({ message: 'Title, category and price are required' });
  }

  try {
    const organization = await db.query(
      'SELECT id, primary_product_type FROM organizations WHERE id = $1',
      [req.user.organizationId]
    );

    const imageUrls = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const salePrice = Number(price);
    const mrp = originalPrice ? Number(originalPrice) : salePrice;
    const best = bestPrice ? Number(bestPrice) : Math.round(salePrice * 0.85 * 100) / 100;

    const productInsert = await db.query(
      `INSERT INTO products
       (organization_id, product_type, title, description, category, price, stock, image_urls,
        original_price, best_price, rating, review_count, badge, sizes, colors, fabric,
        character_name, pattern_type, pattern_coverage, product_sub_type, is_sold_out, is_featured,
        color_label)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
       RETURNING *`,
      [
        req.user.organizationId,
        organization.rows[0].primary_product_type,
        title,
        description || '',
        category,
        salePrice,
        Number(stock || 0),
        imageUrls,
        mrp,
        best,
        rating ? Number(rating) : 4.5,
        reviewCount ? Number(reviewCount) : 0,
        badge || null,
        parseArrayField(sizes),
        parseArrayField(colors),
        fabric || null,
        characterName || null,
        patternType || null,
        patternCoverage || null,
        productSubType || null,
        isSoldOut === 'true' || isSoldOut === true,
        isFeatured === 'true' || isFeatured === true,
        colorLabel?.trim() || null,
      ]
    );

    return res.status(201).json({ message: 'Product created', product: productInsert.rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const listProductsForOrganization = async (req, res) => {
  try {
    const rows = await listProductsQuery(req.user.organizationId, req.query);
    const products = await attachVariantsToProducts(req.user.organizationId, rows);
    return res.json({ products, count: products.length });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const listPublicProductsByOrgCode = async (req, res) => {
  const { orgCode } = req.params;

  try {
    const organization = await db.query('SELECT id FROM organizations WHERE code = $1', [orgCode]);

    if (!organization.rows.length) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    const rows = await listProductsQuery(organization.rows[0].id, req.query);
    const products = await attachVariantsToProducts(organization.rows[0].id, rows);
    return res.json({ products, count: products.length });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const removed = await db.query(
      'DELETE FROM products WHERE id = $1 AND organization_id = $2 RETURNING id, title',
      [id, req.user.organizationId]
    );

    if (!removed.rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ message: 'Product deleted', product: removed.rows[0] });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(400).json({
        message:
          'This product cannot be deleted because it appears on existing orders. For a real store you would archive it instead.',
      });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createProduct,
  listProductsForOrganization,
  listPublicProductsByOrgCode,
  deleteProduct,
};
