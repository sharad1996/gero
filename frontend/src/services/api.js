const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();

  if (!contentType.includes('application/json')) {
    if (text.trimStart().startsWith('<!DOCTYPE') || text.trimStart().startsWith('<html')) {
      throw new Error(
        response.status === 404
          ? 'API route not found. Please restart the backend server (npm start in backend folder).'
          : 'Server returned HTML instead of JSON. Is the backend running on port 5000?'
      );
    }
    throw new Error(text || `Request failed (${response.status})`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON response from server');
  }

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
};

export const api = {
  adminRegister: async (payload) => {
    const response = await fetch(`${API_BASE}/auth/admin/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  adminLogin: async (payload) => {
    const response = await fetch(`${API_BASE}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  userRegister: async (payload) => {
    const response = await fetch(`${API_BASE}/auth/user/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  userLogin: async (payload) => {
    const response = await fetch(`${API_BASE}/auth/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  getPublicProducts: async (orgCode, category) => {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const response = await fetch(`${API_BASE}/products/public/${orgCode}${query}`);
    return parseResponse(response);
  },
  getProducts: async (token, filters = {}) => {
    const params = new URLSearchParams();
    const map = {
      category: 'category',
      size: 'size',
      color: 'color',
      fabric: 'fabric',
      character: 'character',
      pattern: 'pattern',
      patternCoverage: 'patternCoverage',
      productType: 'productType',
      minPrice: 'minPrice',
      maxPrice: 'maxPrice',
      search: 'search',
      sort: 'sort',
    };
    Object.entries(map).forEach(([key, param]) => {
      const value = filters[key];
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        params.set(param, value);
      }
    });
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await fetch(`${API_BASE}/products${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  createProduct: async (token, formData) => {
    const response = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    return parseResponse(response);
  },
  createOrder: async (token, payload) => {
    const response = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  getMyOrders: async (token) => {
    const response = await fetch(`${API_BASE}/orders/mine`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  getCart: async (token) => {
    const response = await fetch(`${API_BASE}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  addToCart: async (token, payload) => {
    const response = await fetch(`${API_BASE}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  updateCartItem: async (token, productId, quantity, selectedSize = '') => {
    const response = await fetch(`${API_BASE}/cart/items/${productId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity, selectedSize }),
    });
    return parseResponse(response);
  },
  removeCartItem: async (token, productId, selectedSize = '') => {
    const params = selectedSize ? `?selectedSize=${encodeURIComponent(selectedSize)}` : '';
    const response = await fetch(`${API_BASE}/cart/items/${productId}${params}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  checkout: async (token, payload) => {
    const response = await fetch(`${API_BASE}/orders/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  createRazorpayOrder: async (token, payload) => {
    const response = await fetch(`${API_BASE}/payments/razorpay/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  verifyRazorpayPayment: async (token, payload) => {
    const response = await fetch(`${API_BASE}/payments/razorpay/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  deleteProduct: async (token, productId) => {
    const response = await fetch(`${API_BASE}/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  getProductDetail: async (token, productId) => {
    const response = await fetch(`${API_BASE}/products/${productId}/detail`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  createColorVariant: async (token, productId, formData) => {
    const response = await fetch(`${API_BASE}/products/${productId}/variants`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    return parseResponse(response);
  },
  getAdminOrders: async (token, { from, to } = {}) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const response = await fetch(`${API_BASE}/admin/orders${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  getMyProfile: async (token) => {
    const response = await fetch(`${API_BASE}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  updateMyProfile: async (token, payload) => {
    const response = await fetch(`${API_BASE}/users/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  getContactInfo: async (token) => {
    const response = await fetch(`${API_BASE}/settings/contact`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  getShopFilterConfig: async (token) => {
    const response = await fetch(`${API_BASE}/settings/filters`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  getAdminContact: async (token) => {
    const response = await fetch(`${API_BASE}/settings/admin/contact`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  saveAdminContact: async (token, payload) => {
    const response = await fetch(`${API_BASE}/settings/admin/contact`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  getAdminShopFilters: async (token) => {
    const response = await fetch(`${API_BASE}/settings/admin/filters`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
  saveAdminShopFilters: async (token, payload) => {
    const response = await fetch(`${API_BASE}/settings/admin/filters`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return parseResponse(response);
  },
  getAdminAnalytics: async (token, { from, to } = {}) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const response = await fetch(`${API_BASE}/admin/analytics${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return parseResponse(response);
  },
};
