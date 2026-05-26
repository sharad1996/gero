const DEFAULT_SHOP_FILTERS = [
  {
    key: 'size',
    label: 'Size',
    enabled: true,
    sortOrder: 1,
    filterType: 'checkbox_grid',
    options: ['S', 'M', 'L', 'XL', 'XXL'],
  },
  {
    key: 'price',
    label: 'Price',
    enabled: true,
    sortOrder: 2,
    filterType: 'price_range',
    options: { min: 0, max: 2000, step: 50 },
  },
  {
    key: 'color',
    label: 'Color',
    enabled: true,
    sortOrder: 3,
    filterType: 'color_swatches',
    options: [
      { name: 'Black', hex: '#111111' },
      { name: 'White', hex: '#f5f5f5' },
      { name: 'Navy', hex: '#1e3a5f' },
      { name: 'Royal Blue', hex: '#2563eb' },
      { name: 'Lilac', hex: '#c4b5fd' },
      { name: 'Beige', hex: '#d4b896' },
      { name: 'Green', hex: '#22c55e' },
      { name: 'Red', hex: '#dc2626' },
    ],
  },
  {
    key: 'fabric',
    label: 'Fabric',
    enabled: true,
    sortOrder: 4,
    filterType: 'checkbox_list',
    options: ['Textured', '100% Cotton', 'Cotton Blend', 'Polyester'],
  },
  {
    key: 'character',
    label: 'Character',
    enabled: true,
    sortOrder: 5,
    filterType: 'checkbox_list',
    options: ['Spiderman', 'Thor', 'Marvel', 'Disney', 'Batman'],
  },
  {
    key: 'pattern',
    label: 'Pattern',
    enabled: true,
    sortOrder: 6,
    filterType: 'checkbox_list',
    options: ['Printed', 'Textured', 'Puff Print', 'Solid'],
  },
  {
    key: 'patternCoverage',
    label: 'Pattern coverage',
    enabled: true,
    sortOrder: 7,
    filterType: 'checkbox_list',
    options: ['Front', 'Back', 'All Over'],
  },
  {
    key: 'productType',
    label: 'Product type',
    enabled: true,
    sortOrder: 8,
    filterType: 'checkbox_list',
    options: ['T-shirt', 'Oversized T-shirt', 'Polo', 'Hoodie'],
  },
  {
    key: 'category',
    label: 'Category',
    enabled: true,
    sortOrder: 9,
    filterType: 'category_radio',
    options: [
      { value: '', label: 'All' },
      { value: 'mens', label: "Men's" },
      { value: 'womens', label: "Women's" },
      { value: 'kids', label: 'Kids' },
    ],
  },
];

const normalizeFilters = (raw) => {
  if (!Array.isArray(raw) || !raw.length) return DEFAULT_SHOP_FILTERS;
  return raw
    .filter((f) => f && f.key)
    .map((f, i) => ({
      key: String(f.key),
      label: String(f.label || f.key),
      enabled: f.enabled !== false,
      sortOrder: Number(f.sortOrder ?? i + 1),
      filterType: f.filterType || 'checkbox_list',
      options: f.options ?? [],
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);
};

module.exports = { DEFAULT_SHOP_FILTERS, normalizeFilters };
