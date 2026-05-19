import { useState } from 'react';
import {
  CHARACTER_OPTIONS,
  COLOR_OPTIONS,
  FABRIC_OPTIONS,
  PATTERN_COVERAGE,
  PATTERN_OPTIONS,
  PRODUCT_TYPES,
  SIZES,
} from '../../store/constants';

function FilterSection({ title, openDefault = true, children }) {
  const [open, setOpen] = useState(openDefault);
  return (
    <div className={`filter-section ${open ? 'open' : ''}`}>
      <button type="button" className="filter-section-head" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span className="filter-chevron" aria-hidden="true" />
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

function ShopFilters({ filters, onChange, hidden, onToggleHide }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  const toggleArrayValue = (key, value) => {
    const current = filters[key] || '';
    set(key, current === value ? '' : value);
  };

  return (
    <aside className={`shop-filters ${hidden ? 'collapsed' : ''}`}>
      <div className="shop-filters-head">
        <button type="button" className="filter-hide-btn" onClick={onToggleHide}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              fill="currentColor"
              d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"
            />
          </svg>
          {hidden ? 'Show filters' : 'Hide filters'}
        </button>
      </div>

      {!hidden && (
        <>
          <FilterSection title="Size">
            <div className="filter-size-grid">
              {SIZES.map((size) => (
                <label key={size} className="filter-size-item">
                  <input
                    type="checkbox"
                    checked={filters.size === size}
                    onChange={() => toggleArrayValue('size', size)}
                  />
                  <span>{size}</span>
                </label>
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Price">
            <div className="filter-price">
              <input
                type="range"
                min="0"
                max="2000"
                step="50"
                value={filters.maxPrice || 2000}
                onChange={(e) => set('maxPrice', e.target.value)}
              />
              <div className="filter-price-labels">
                <span>₹0</span>
                <span>₹{Number(filters.maxPrice || 2000).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </FilterSection>

          <FilterSection title="Color">
            <ul className="filter-color-list">
              {COLOR_OPTIONS.map((c) => (
                <li key={c.name}>
                  <label className="filter-color-row">
                    <span className="filter-color-swatch" style={{ background: c.hex }} />
                    <span>{c.name}</span>
                    <input
                      type="checkbox"
                      className="filter-checkbox-right"
                      checked={filters.color === c.name}
                      onChange={() => toggleArrayValue('color', c.name)}
                    />
                  </label>
                </li>
              ))}
            </ul>
            <button type="button" className="filter-show-more">
              Show more
            </button>
          </FilterSection>

          <FilterSection title="Fabric">
            <ul className="filter-check-list">
              {FABRIC_OPTIONS.map((f) => (
                <li key={f}>
                  <label>
                    <span>{f}</span>
                    <input
                      type="checkbox"
                      checked={filters.fabric === f}
                      onChange={() => toggleArrayValue('fabric', f)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Character">
            <ul className="filter-check-list">
              {CHARACTER_OPTIONS.map((c) => (
                <li key={c}>
                  <label>
                    <span>{c}</span>
                    <input
                      type="checkbox"
                      checked={filters.character === c}
                      onChange={() => toggleArrayValue('character', c)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Pattern">
            <ul className="filter-check-list">
              {PATTERN_OPTIONS.map((p) => (
                <li key={p}>
                  <label>
                    <span>{p}</span>
                    <input
                      type="checkbox"
                      checked={filters.pattern === p}
                      onChange={() => toggleArrayValue('pattern', p)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Pattern coverage">
            <ul className="filter-check-list">
              {PATTERN_COVERAGE.map((p) => (
                <li key={p}>
                  <label>
                    <span>{p}</span>
                    <input
                      type="checkbox"
                      checked={filters.patternCoverage === p}
                      onChange={() => toggleArrayValue('patternCoverage', p)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Product type">
            <ul className="filter-check-list">
              {PRODUCT_TYPES.map((t) => (
                <li key={t}>
                  <label>
                    <span>{t}</span>
                    <input
                      type="checkbox"
                      checked={filters.productType === t}
                      onChange={() => toggleArrayValue('productType', t)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>

          <FilterSection title="Category">
            <ul className="filter-check-list">
              {[
                { value: '', label: 'All' },
                { value: 'mens', label: "Men's" },
                { value: 'womens', label: "Women's" },
                { value: 'kids', label: 'Kids' },
              ].map((cat) => (
                <li key={cat.value || 'all'}>
                  <label>
                    <span>{cat.label}</span>
                    <input
                      type="radio"
                      name="category"
                      checked={filters.category === cat.value}
                      onChange={() => set('category', cat.value)}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </FilterSection>
        </>
      )}
    </aside>
  );
}

export default ShopFilters;
