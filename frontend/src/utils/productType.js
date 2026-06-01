export function isClothesProduct(product) {
  const type = String(product?.product_type || product?.productType || '').toLowerCase();
  return (
    type.includes('cloth') ||
    type.includes('apparel') ||
    type.includes('fashion') ||
    type.includes('wear')
  );
}

export function getProductSizes(product) {
  const sizes = product?.sizes;
  if (!sizes?.length) return ['S', 'M', 'L', 'XL', 'XXL'];
  return sizes;
}

export function getColorVariants(product) {
  if (product?.color_variants?.length) return product.color_variants;
  return [product];
}
