const isClothesProduct = (product) => {
  const type = String(product?.product_type || '').toLowerCase();
  return (
    type.includes('cloth') ||
    type.includes('apparel') ||
    type.includes('fashion') ||
    type.includes('wear')
  );
};

const mapProductRow = (row) => ({
  id: row.id,
  organization_id: row.organization_id,
  product_type: row.product_type,
  title: row.title,
  description: row.description,
  category: row.category,
  price: Number(row.price),
  stock: row.stock,
  image_urls: row.image_urls,
  original_price: row.original_price != null ? Number(row.original_price) : null,
  best_price: row.best_price != null ? Number(row.best_price) : null,
  rating: row.rating != null ? Number(row.rating) : null,
  review_count: row.review_count,
  badge: row.badge,
  sizes: row.sizes || [],
  colors: row.colors || [],
  fabric: row.fabric,
  character_name: row.character_name,
  pattern_type: row.pattern_type,
  pattern_coverage: row.pattern_coverage,
  product_sub_type: row.product_sub_type,
  is_sold_out: row.is_sold_out,
  is_featured: row.is_featured,
  variant_group_id: row.variant_group_id,
  color_label: row.color_label,
  created_at: row.created_at,
  is_clothes: isClothesProduct(row),
});

module.exports = {
  isClothesProduct,
  mapProductRow,
};
