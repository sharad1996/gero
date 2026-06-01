import { useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import { getProductImageUrl } from '../../utils/productImage';
import { getColorVariants, getProductSizes, isClothesProduct } from '../../utils/productType';
import '../../styles/add-to-cart-dialog.css';

function calcDiscount(price, originalPrice) {
  const mrp = Number(originalPrice || price);
  const sale = Number(price);
  if (!mrp || mrp <= sale) return 0;
  return Math.round(((mrp - sale) / mrp) * 100);
}

function AddToCartDialog({ open, product, token, onClose, onAdded }) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [activeProduct, setActiveProduct] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!open || !product?.id || !token) return;

    let cancelled = false;
    setLoading(true);
    setError('');
    setSelectedSize('');
    setImageIndex(0);

    (async () => {
      try {
        const data = await api.getProductDetail(token, product.id);
        if (cancelled) return;
        setDetail(data);
        const initial = data.color_variants?.find((v) => v.id === product.id) || data.product;
        setActiveProduct(initial);
      } catch (err) {
        if (!cancelled) {
          setDetail({ product, color_variants: getColorVariants(product) });
          setActiveProduct(product);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, product?.id, token]);

  const display = activeProduct || product;
  const isClothes = isClothesProduct(display);
  const colorVariants = useMemo(() => {
    if (detail?.color_variants?.length) return detail.color_variants;
    return getColorVariants(product);
  }, [detail, product]);

  const sizes = getProductSizes(display);
  const images = useMemo(() => {
    const urls = display?.image_urls?.length ? display.image_urls : product?.image_urls;
    if (!urls?.length) return [getProductImageUrl(display || product)];
    return urls.map((_, i) => getProductImageUrl(display || product, i));
  }, [display, product]);

  const mrp = Number(display?.original_price || display?.price || 0);
  const price = Number(display?.price || 0);
  const bestPrice = Number(display?.best_price || price);
  const discount = calcDiscount(price, mrp);
  const soldOut = display?.is_sold_out || display?.stock <= 0;

  const handleColorSelect = (variant) => {
    setActiveProduct(variant);
    setImageIndex(0);
    setSelectedSize('');
    setError('');
  };

  const handleAdd = async () => {
    if (!display?.id) return;
    setError('');

    if (isClothes && !selectedSize) {
      setError('Please select a size');
      return;
    }

    setAdding(true);
    try {
      await api.addToCart(token, {
        productId: display.id,
        quantity: 1,
        selectedSize: isClothes ? selectedSize : '',
      });
      onAdded?.(display, isClothes ? selectedSize : '');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (!open || !product) return null;

  const colorLabel =
    display?.color_label ||
    display?.colors?.[0] ||
    'Default';

  return (
    <div className="add-cart-overlay" role="presentation" onClick={onClose}>
      <div
        className="add-cart-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-cart-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="add-cart-header">
          <h2 id="add-cart-title">Add to cart</h2>
          <button type="button" className="add-cart-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        {loading ? (
          <p className="add-cart-loading">Loading product…</p>
        ) : (
          <div className="add-cart-body">
            <div className="add-cart-gallery">
              {images.length > 1 && (
                <div className="add-cart-thumbs">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      className={`add-cart-thumb ${i === imageIndex ? 'active' : ''}`}
                      onClick={() => setImageIndex(i)}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              )}
              <div className="add-cart-main-image">
                {display?.badge && <span className="add-cart-badge">{display.badge}</span>}
                <img src={images[imageIndex]} alt={display?.title} />
                {images.length > 1 && (
                  <div className="add-cart-image-nav">
                    <button
                      type="button"
                      onClick={() => setImageIndex((i) => (i - 1 + images.length) % images.length)}
                      aria-label="Previous image"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageIndex((i) => (i + 1) % images.length)}
                      aria-label="Next image"
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="add-cart-details">
              <div className="add-cart-price-row">
                <span className="add-cart-sale">₹{price.toLocaleString('en-IN')}</span>
                {mrp > price && (
                  <span className="add-cart-mrp">₹{mrp.toLocaleString('en-IN')}</span>
                )}
                {discount > 0 && <span className="add-cart-discount">{discount}% OFF</span>}
              </div>
              {bestPrice <= price && (
                <p className="add-cart-best">Best price ₹{bestPrice.toLocaleString('en-IN')}</p>
              )}

              <h3 className="add-cart-title">{display?.title}</h3>

              <div className="add-cart-rating">
                <span aria-hidden="true">★</span>
                {Number(display?.rating || 4.5).toFixed(1)} | {display?.review_count || 0}
              </div>

              {isClothes && colorVariants.length > 1 && (
                <div>
                  <p className="add-cart-section-label">
                    <span>Color — {colorLabel}</span>
                  </p>
                  <div className="add-cart-color-row">
                    {colorVariants.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        className={`add-cart-color-btn ${variant.id === display?.id ? 'active' : ''}`}
                        title={variant.color_label || variant.title}
                        onClick={() => handleColorSelect(variant)}
                      >
                        <img src={getProductImageUrl(variant)} alt={variant.color_label || variant.title} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isClothes && (
                <div>
                  <p className="add-cart-section-label">
                    <span>Select size</span>
                  </p>
                  <div className="add-cart-size-grid">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`add-cart-size-btn ${selectedSize === size ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedSize(size);
                          setError('');
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && <p className="add-cart-error">{error}</p>}

              <button
                type="button"
                className="add-cart-submit"
                disabled={soldOut || adding}
                onClick={handleAdd}
              >
                {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AddToCartDialog;
