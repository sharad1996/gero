import { useState } from 'react';
import { getProductImageUrl } from '../../utils/productImage';

function calcDiscount(price, originalPrice) {
  const mrp = Number(originalPrice || price);
  const sale = Number(price);
  if (!mrp || mrp <= sale) return 0;
  return Math.round(((mrp - sale) / mrp) * 100);
}

function ProductCardStore({ product, onAddToCart }) {
  const images = product.image_urls?.length
    ? product.image_urls.map((_, i) => getProductImageUrl(product, i))
    : [getProductImageUrl(product)];

  const [activeIndex, setActiveIndex] = useState(0);
  const mrp = Number(product.original_price || product.price);
  const price = Number(product.price);
  const bestPrice = Number(product.best_price || price);
  const discount = calcDiscount(price, mrp);
  const soldOut = product.is_sold_out || product.stock <= 0;
  const rating = Number(product.rating || 4.5).toFixed(1);
  const reviews = product.review_count || 0;

  const showPrev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const showNext = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <article className="store-product-card">
      <div
        className="store-product-media"
        onMouseEnter={() => images.length > 1 && setActiveIndex(1 % images.length)}
        onMouseLeave={() => setActiveIndex(0)}
      >
        {product.badge && <span className="store-badge store-badge-promo">{product.badge}</span>}
        {product.is_featured && !product.badge && (
          <span className="store-badge store-badge-best">BEST SELLER</span>
        )}

        <img src={images[activeIndex]} alt={product.title} loading="lazy" />

        <div className="store-rating-pill">
          <span aria-hidden="true">★</span> {rating} | {reviews}
        </div>

        {images.length > 1 && (
          <div className="store-image-indicator">
            <button type="button" onClick={showPrev} aria-label="Previous image">
              ‹
            </button>
            <span>
              {activeIndex + 1}/{images.length}
            </span>
            <button type="button" onClick={showNext} aria-label="Next image">
              ›
            </button>
          </div>
        )}
      </div>

      <div className="store-product-info">
        <div className="store-price-block">
          <div className="store-price-row">
            <strong className="store-sale-price">₹{price.toLocaleString('en-IN')}</strong>
            {mrp > price && (
              <span className="store-mrp">₹{mrp.toLocaleString('en-IN')}</span>
            )}
            {discount > 0 && <span className="store-discount">{discount}% OFF</span>}
          </div>
          {bestPrice < price && (
            <p className="store-best-price">Best price ₹{bestPrice.toLocaleString('en-IN')}</p>
          )}
        </div>

        <h3 className="store-product-title">{product.title}</h3>

        {soldOut ? (
          <button type="button" className="store-add-btn sold-out" disabled>
            Sold out
          </button>
        ) : (
          <button type="button" className="store-add-btn" onClick={() => onAddToCart(product)}>
            Add to cart
          </button>
        )}
      </div>
    </article>
  );
}

export default ProductCardStore;
