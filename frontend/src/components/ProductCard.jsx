import { getProductImageUrl } from '../utils/productImage';

function ProductCard({ product, onAddToCart, onDeleteClick, onManageVariants }) {
  const firstImage = getProductImageUrl(product);

  return (
    <article className="product-card">
      {onDeleteClick && (
        <button
          type="button"
          className="product-delete-btn"
          aria-label={`Delete ${product.title}`}
          onClick={() => onDeleteClick(product)}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M9 3v1H4v2h1v13c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V6h1V4h-5V3H9zm0 5h2v9H9V8zm4 0h2v9h-2V8z"
            />
          </svg>
        </button>
      )}
      <div className="product-card-image-wrap">
        <img src={firstImage} alt={product.title} loading="lazy" />
      </div>
      <div className="product-body">
        <div>
          <h3>{product.title}</h3>
          <p>{product.description || 'No description available.'}</p>
        </div>
        <div className="product-meta">
          <span className="chip">{product.category}</span>
          <span className="chip">{product.product_type}</span>
        </div>
        <div className="product-footer">
          <div className="price-row">
            <strong className="price-tag">₹ {Number(product.price).toLocaleString('en-IN')}</strong>
            <span className="stock-pill">{product.stock} in stock</span>
          </div>
          {onManageVariants && (
            <button type="button" className="btn-variant-manage" onClick={() => onManageVariants(product)}>
              Add colors
            </button>
          )}
          {onAddToCart && (
            <button type="button" className="btn-cart-add" onClick={() => onAddToCart(product)}>
              Add to cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
