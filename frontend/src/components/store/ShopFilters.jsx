import { useState } from 'react';

const STATE_KEYS = {
  size: 'size',
  color: 'color',
  fabric: 'fabric',
  character: 'character',
  pattern: 'pattern',
  patternCoverage: 'patternCoverage',
  productType: 'productType',
  category: 'category',
  price: 'maxPrice',
};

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

function renderFilterBody(filter, filters, set, toggleArrayValue) {
  const stateKey = STATE_KEYS[filter.key] || filter.key;

  if (filter.filterType === 'checkbox_grid' && Array.isArray(filter.options)) {
    return (
      <div className="filter-size-grid">
        {filter.options.map((size) => (
          <label key={size} className="filter-size-item">
            <input
              type="checkbox"
              checked={filters[stateKey] === size}
              onChange={() => toggleArrayValue(stateKey, size)}
            />
            <span>{size}</span>
          </label>
        ))}
      </div>
    );
  }

  if (filter.filterType === 'price_range') {
    const opts = filter.options || { min: 0, max: 2000, step: 50 };
    const max = Number(opts.max) || 2000;
    return (
      <div className="filter-price">
        <input
          type="range"
          min={opts.min ?? 0}
          max={max}
          step={opts.step ?? 50}
          value={filters.maxPrice || max}
          onChange={(e) => set('maxPrice', e.target.value)}
        />
        <div className="filter-price-labels">
          <span>₹{Number(opts.min ?? 0).toLocaleString('en-IN')}</span>
          <span>₹{Number(filters.maxPrice || max).toLocaleString('en-IN')}</span>
        </div>
      </div>
    );
  }

  if (filter.filterType === 'color_swatches' && Array.isArray(filter.options)) {
    return (
      <ul className="filter-color-list">
        {filter.options.map((c) => (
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
    );
  }

  if (filter.filterType === 'category_radio' && Array.isArray(filter.options)) {
    return (
      <ul className="filter-check-list">
        {filter.options.map((cat) => (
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
    );
  }

  if (Array.isArray(filter.options)) {
    return (
      <ul className="filter-check-list">
        {filter.options.map((opt) => (
          <li key={opt}>
            <label>
              <span>{opt}</span>
              <input
                type="checkbox"
                checked={filters[stateKey] === opt}
                onChange={() => toggleArrayValue(stateKey, opt)}
              />
            </label>
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

function ShopFilters({ filters, onChange, hidden, onToggleHide, filterConfig = [] }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  const toggleArrayValue = (key, value) => {
    const current = filters[key] || '';
    set(key, current === value ? '' : value);
  };

  const activeFilters = filterConfig.length ? filterConfig : [];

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
          {activeFilters.map((filter) => (
            <FilterSection key={filter.key} title={filter.label || filter.key}>
              {renderFilterBody(filter, filters, set, toggleArrayValue)}
            </FilterSection>
          ))}
          {!activeFilters.length && (
            <p className="store-empty" style={{ padding: '1rem', fontSize: '0.85rem' }}>
              No filters configured. Ask your admin to set up shop filters.
            </p>
          )}
        </>
      )}
    </aside>
  );
}

export default ShopFilters;
