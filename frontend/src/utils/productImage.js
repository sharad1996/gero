const API_HOST = 'http://localhost:5000';

export function getProductImageUrl(product, index = 0) {
  const path = product?.image_urls?.[index];
  if (path) return `${API_HOST}${path}`;
  return 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80';
}
