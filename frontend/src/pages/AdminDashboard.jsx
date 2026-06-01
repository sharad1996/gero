import { useEffect, useState } from 'react';
import AdminPageShell from '../components/AdminPageShell';
import ProductCard from '../components/ProductCard';
import ConfirmDialog from '../components/ConfirmDialog';
import ProductVariantManager from '../components/admin/ProductVariantManager';
import { api } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/admin.css';

const emptyProduct = {
  title: '',
  description: '',
  category: 'mens',
  price: '',
  originalPrice: '',
  bestPrice: '',
  stock: '',
  badge: '',
  sizes: 'S,M,L,XL',
  colors: 'Black,White',
  colorLabel: '',
  fabric: '',
  characterName: '',
  patternType: '',
  patternCoverage: '',
  productSubType: '',
  rating: '4.5',
  reviewCount: '0',
  isSoldOut: false,
  isFeatured: false,
};

function AdminDashboard({ token, user }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [productData, setProductData] = useState(emptyProduct);
  const [images, setImages] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [variantProduct, setVariantProduct] = useState(null);

  const loadProducts = async () => {
    try {
      const data = await api.getProducts(token, category ? { category } : {});
      setProducts(data.products);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) loadProducts();
  }, [token, category]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      Object.entries(productData).forEach(([key, value]) => {
        if (typeof value === 'boolean') formData.append(key, value ? 'true' : 'false');
        else if (value !== '' && value != null) formData.append(key, value);
      });
      Array.from(images).forEach((file) => formData.append('images', file));
      const data = await api.createProduct(token, formData);
      setMessage(data.message);
      toast.success(`${productData.title}  published successfully`);
      setProductData(emptyProduct);
      setImages([]);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const confirmDeleteProduct = async () => {
    if (!pendingDelete) return;
    setError('');
    setMessage('');
    try {
      await api.deleteProduct(token, pendingDelete.id);
      setMessage(`Deleted "${pendingDelete.title}"`);
      setPendingDelete(null);
      loadProducts();
    } catch (err) {
      setError(err.message);
      setPendingDelete(null);
    }
  };

  return (
    <AdminPageShell>
      <section className="admin-layout main-content">
        <aside className="admin-sidebar">
          <h2>Admin Panel</h2>
          <p className="muted small">Welcome, {user?.full_name}. Manage your organization catalog.</p>
          {message && <p className="ok-text flash-msg">{message}</p>}
          {error && <p className="error-text flash-msg">{error}</p>}
          <form onSubmit={handleCreate} className="admin-form">
            <h3>New product</h3>
            <input placeholder="Title" value={productData.title} onChange={(e) => setProductData({ ...productData, title: e.target.value })} required />
            <textarea placeholder="Description" value={productData.description} onChange={(e) => setProductData({ ...productData, description: e.target.value })} />
            <select value={productData.category} onChange={(e) => setProductData({ ...productData, category: e.target.value })}>
              <option value="mens">mens</option>
              <option value="womens">womens</option>
              <option value="kids">kids</option>
            </select>
            <input type="number" placeholder="Sale price (₹)" value={productData.price} onChange={(e) => setProductData({ ...productData, price: e.target.value })} required />
            <input type="number" placeholder="MRP / original price" value={productData.originalPrice} onChange={(e) => setProductData({ ...productData, originalPrice: e.target.value })} />
            <input type="number" placeholder="Best price" value={productData.bestPrice} onChange={(e) => setProductData({ ...productData, bestPrice: e.target.value })} />
            <input type="number" placeholder="Stock" value={productData.stock} onChange={(e) => setProductData({ ...productData, stock: e.target.value })} required />
            <input placeholder="Badge e.g. BUY 3 @ 1199" value={productData.badge} onChange={(e) => setProductData({ ...productData, badge: e.target.value })} />
            <input placeholder="Sizes (comma separated)" value={productData.sizes} onChange={(e) => setProductData({ ...productData, sizes: e.target.value })} />
            <input placeholder="Colors (comma separated)" value={productData.colors} onChange={(e) => setProductData({ ...productData, colors: e.target.value })} />
            <input placeholder="Color label for variant swatch (e.g. Black)" value={productData.colorLabel} onChange={(e) => setProductData({ ...productData, colorLabel: e.target.value })} />
            <input placeholder="Fabric" value={productData.fabric} onChange={(e) => setProductData({ ...productData, fabric: e.target.value })} />
            <input placeholder="Character" value={productData.characterName} onChange={(e) => setProductData({ ...productData, characterName: e.target.value })} />
            <input placeholder="Pattern" value={productData.patternType} onChange={(e) => setProductData({ ...productData, patternType: e.target.value })} />
            <input placeholder="Pattern coverage" value={productData.patternCoverage} onChange={(e) => setProductData({ ...productData, patternCoverage: e.target.value })} />
            <input placeholder="Product type e.g. Oversized T-shirt" value={productData.productSubType} onChange={(e) => setProductData({ ...productData, productSubType: e.target.value })} />
            <input type="number" step="0.1" placeholder="Rating" value={productData.rating} onChange={(e) => setProductData({ ...productData, rating: e.target.value })} />
            <input type="number" placeholder="Review count" value={productData.reviewCount} onChange={(e) => setProductData({ ...productData, reviewCount: e.target.value })} />
            <label className="admin-check">
              <input type="checkbox" checked={productData.isFeatured} onChange={(e) => setProductData({ ...productData, isFeatured: e.target.checked })} />
              Featured
            </label>
            <label className="admin-check">
              <input type="checkbox" checked={productData.isSoldOut} onChange={(e) => setProductData({ ...productData, isSoldOut: e.target.checked })} />
              Sold out
            </label>
            <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
            <p className="muted small">Upload multiple images (front, back, side…)</p>
            <button type="submit">Publish product</button>
          </form>
        </aside>

        <div className="admin-catalog-panel">
          <div className="list-header">
            <div>
              <h1 className="page-title">Your Catalog</h1>
              <p className="muted small list-sub">Products visible only to your organization members.</p>
            </div>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="">All categories</option>
              <option value="mens">Men&apos;s</option>
              <option value="womens">Women&apos;s</option>
              <option value="kids">Kids</option>
            </select>
          </div>
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onDeleteClick={() => setPendingDelete(product)}
                onManageVariants={() => setVariantProduct(product)}
              />
            ))}
          </div>
        </div>

        <ProductVariantManager
          open={Boolean(variantProduct)}
          product={variantProduct}
          token={token}
          onClose={() => setVariantProduct(null)}
          onUpdated={loadProducts}
        />

        <ConfirmDialog
          open={Boolean(pendingDelete)}
          title="Delete product?"
          message={pendingDelete ? `Remove "${pendingDelete.title}" from the store?` : ''}
          confirmLabel="Delete"
          onConfirm={confirmDeleteProduct}
          onCancel={() => setPendingDelete(null)}
        />
      </section>
    </AdminPageShell>
  );
}

export default AdminDashboard;
