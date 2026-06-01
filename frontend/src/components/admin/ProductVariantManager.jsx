import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { getProductImageUrl } from '../../utils/productImage';
import { isClothesProduct } from '../../utils/productType';

const emptyVariantForm = {
  colorLabel: '',
  title: '',
  description: '',
  price: '',
  originalPrice: '',
  bestPrice: '',
  badge: '',
};

function ProductVariantManager({ open, product, token, onClose, onUpdated }) {
  const [variants, setVariants] = useState([]);
  const [form, setForm] = useState(emptyVariantForm);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    if (!product?.id || !token) return;
    setLoading(true);
    setError('');
    try {
      const detail = await api.getProductDetail(token, product.id);
      setVariants(detail.color_variants || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && product?.id) {
      setForm(emptyVariantForm);
      setImages([]);
      setShowForm(false);
      load();
    }
  }, [open, product?.id, token]);

  if (!open || !product) return null;

  if (!isClothesProduct(product)) {
    return (
      <div className="modal-overlay" role="presentation" onClick={onClose}>
        <div className="modal-box" role="dialog" onClick={(e) => e.stopPropagation()}>
          <h3>Color variants</h3>
          <p className="modal-message">
            Color options are only for clothing stores. This organization&apos;s product type is not
            clothes.
          </p>
          <div className="modal-actions">
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const openAddForm = () => {
    setForm({
      ...emptyVariantForm,
      title: product.title || '',
      description: product.description || '',
      price: product.price != null ? String(product.price) : '',
      originalPrice: product.original_price != null ? String(product.original_price) : '',
      bestPrice: product.best_price != null ? String(product.best_price) : '',
    });
    setImages([]);
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('colorLabel', form.colorLabel.trim());
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('price', form.price);
      if (form.originalPrice) formData.append('originalPrice', form.originalPrice);
      if (form.bestPrice) formData.append('bestPrice', form.bestPrice);
      if (form.badge.trim()) formData.append('badge', form.badge.trim());
      Array.from(images).forEach((file) => formData.append('images', file));

      await api.createColorVariant(token, product.id, formData);
      setForm(emptyVariantForm);
      setImages([]);
      setShowForm(false);
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVariant = async (variantId) => {
    if (variantId === product.id) return;
    if (!window.confirm('Remove this color from the product? It will be deleted from the catalog.')) {
      return;
    }
    setError('');
    try {
      await api.deleteProduct(token, variantId);
      await load();
      onUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div className="modal-box variant-manager-box" role="dialog" onClick={(e) => e.stopPropagation()}>
        <h3>Colors — {product.title}</h3>
        <p className="modal-message muted small">
          Add another color with its own title, images and prices. Sizes and filters stay same as this
          product.
        </p>

        {loading ? (
          <p className="muted small">Loading…</p>
        ) : (
          <>
            <ul className="variant-linked-list">
              {variants.map((v) => (
                <li key={v.id}>
                  <img src={getProductImageUrl(v)} alt="" width={40} height={40} />
                  <span>
                    <strong>{v.color_label || '—'}</strong>
                    <span className="muted small"> · {v.title}</span>
                  </span>
                  {v.id !== product.id && (
                    <button
                      type="button"
                      className="variant-unlink-btn"
                      onClick={() => handleDeleteVariant(v.id)}
                    >
                      Delete
                    </button>
                  )}
                </li>
              ))}
            </ul>

            {!showForm ? (
              <button type="button" className="primary-btn variant-add-color-btn" onClick={openAddForm}>
                + Add new color
              </button>
            ) : (
              <form className="variant-add-form" onSubmit={handleSubmit}>
                <h4>New color</h4>
                <input
                  placeholder="Color name * (e.g. Navy Blue)"
                  value={form.colorLabel}
                  onChange={(e) => setForm({ ...form, colorLabel: e.target.value })}
                  required
                />
                <input
                  placeholder="Title *"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
                <textarea
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                />
                <input
                  type="number"
                  placeholder="Sale price (₹) *"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Base price / MRP (₹)"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Best price (₹)"
                  value={form.bestPrice}
                  onChange={(e) => setForm({ ...form, bestPrice: e.target.value })}
                />
                <input
                  placeholder="Badge e.g. BUY 3 @ 1199"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
                <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} />
                <p className="muted small">Upload images for this color (optional — uses parent images if empty)</p>
                <div className="variant-form-actions">
                  <button type="button" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="primary-btn" disabled={submitting}>
                    {submitting ? 'Saving…' : 'Save color'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {error && <p className="error-text flash-msg">{error}</p>}

        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductVariantManager;
