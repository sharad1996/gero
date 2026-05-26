import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCardStore from '../components/store/ProductCardStore';
import ShopFilters from '../components/store/ShopFilters';
import ShopFooter from '../components/store/ShopFooter';
import ShopHero from '../components/store/ShopHero';
import { SORT_OPTIONS } from '../store/constants';
import { api } from '../services/api';
import '../styles/veirdo-shop.css';

const defaultFilters = {
  category: '',
  size: '',
  color: '',
  fabric: '',
  character: '',
  pattern: '',
  patternCoverage: '',
  productType: '',
  maxPrice: '2000',
  search: '',
  sort: 'featured',
};

function ShopPage({ token, onCartChange }) {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [filtersHidden, setFiltersHidden] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [filterConfig, setFilterConfig] = useState([]);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.getShopFilterConfig(token);
        setFilterConfig(data.filters || []);
      } catch {
        setFilterConfig([]);
      }
    })();
  }, [token]);

  useEffect(() => {
    const q = searchParams.get('search') || '';
    setFilters((prev) => (prev.search === q ? prev : { ...prev, search: q }));
  }, [searchParams]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProducts(token, filters);
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  useEffect(() => {
    if (token) loadProducts();
  }, [token, loadProducts]);

  const handleAddToCart = async (product) => {
    setError('');
    setMessage('');
    try {
      await api.addToCart(token, { productId: product.id, quantity: 1 });
      setMessage(`Added "${product.title}" to cart`);
      onCartChange?.();
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="veirdo-store-page">
      <ShopHero />

      <section id="store-catalog" className="store-catalog">
        <div className="store-catalog-inner">
          <nav className="store-breadcrumb" aria-label="Breadcrumb">
            <span>Home</span>
            <span>/</span>
            <span>T Shirt for Men</span>
          </nav>

          <div className="store-catalog-header">
            <div>
              <h1>T Shirt for Men</h1>
              <p className="store-item-count">{products.length} Items</p>
            </div>
            <label className="store-sort">
              <span>Sort by:</span>
              <select
                value={filters.sort}
                onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {message && <p className="store-flash ok">{message}</p>}
          {error && <p className="store-flash err">{error}</p>}

          <div className={`store-layout ${filtersHidden ? 'filters-hidden' : ''}`}>
            <ShopFilters
              filters={filters}
              onChange={setFilters}
              hidden={filtersHidden}
              onToggleHide={() => setFiltersHidden(!filtersHidden)}
              filterConfig={filterConfig}
            />

            <div className="store-products-panel">
              {loading ? (
                <p className="store-loading">Loading products…</p>
              ) : (
                <div className="store-products-grid">
                  {products.map((product) => (
                    <ProductCardStore key={product.id} product={product} onAddToCart={handleAddToCart} />
                  ))}
                </div>
              )}
              {!loading && !products.length && (
                <p className="store-empty">No products match your filters. Try clearing filters.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <ShopFooter />
    </div>
  );
}

export default ShopPage;
