import { useEffect, useState } from 'react';
import AdminPageShell from '../components/AdminPageShell';
import { api } from '../services/api';
import '../styles/admin-shop-filters.css';

function cloneFilters(list) {
  return list.map((f) => ({
    ...f,
    options: Array.isArray(f.options)
      ? f.options.map((o) => (typeof o === 'object' ? { ...o } : o))
      : f.options && typeof f.options === 'object'
        ? { ...f.options }
        : f.options,
  }));
}

function ListOptionsEditor({ options, onChange, placeholder }) {
  const rows = Array.isArray(options) ? options : [''];

  const updateRow = (index, value) => {
    const next = [...rows];
    next[index] = value;
    onChange(next.map((s) => String(s).trim()).filter(Boolean));
  };

  const addRow = () => {
    const base = Array.isArray(options) && options.length ? options : rows.length ? rows : [''];
    onChange([...base, '']);
  };

  const removeRow = (index) => {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next.map((s) => String(s).trim()).filter(Boolean) : []);
  };

  return (
    <div className="filter-options-editor">
      {rows.map((row, index) => (
        <div key={index} className="filter-option-row">
          <input
            type="text"
            value={row}
            placeholder={placeholder}
            onChange={(e) => updateRow(index, e.target.value)}
          />
          <button type="button" className="filter-row-remove" onClick={() => removeRow(index)} aria-label="Remove">
            ×
          </button>
        </div>
      ))}
      <button type="button" className="filter-add-row-btn" onClick={addRow}>
        + Add option
      </button>
    </div>
  );
}

function ColorOptionsEditor({ options, onChange }) {
  const rows = Array.isArray(options) && options.length ? options : [{ name: '', hex: '#888888' }];

  const updateRow = (index, field, value) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r));
    onChange(next.filter((r) => r.name.trim()));
  };

  const addRow = () => onChange([...rows, { name: '', hex: '#888888' }]);

  const removeRow = (index) => {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next : []);
  };

  return (
    <div className="filter-options-editor filter-color-editor">
      {rows.map((row, index) => (
        <div key={index} className="filter-option-row">
          <input
            type="text"
            value={row.name}
            placeholder="Color name"
            onChange={(e) => updateRow(index, 'name', e.target.value)}
          />
          <input
            type="color"
            value={row.hex || '#888888'}
            onChange={(e) => updateRow(index, 'hex', e.target.value)}
            title="Pick color"
          />
          <span className="filter-hex-preview" style={{ background: row.hex }} />
          <button type="button" className="filter-row-remove" onClick={() => removeRow(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="filter-add-row-btn" onClick={addRow}>
        + Add color
      </button>
    </div>
  );
}

function CategoryOptionsEditor({ options, onChange }) {
  const rows = Array.isArray(options) && options.length ? options : [{ value: '', label: 'All' }];

  const updateRow = (index, field, value) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r));
    onChange(next.filter((r) => r.label.trim()));
  };

  const addRow = () => onChange([...rows, { value: '', label: '' }]);

  const removeRow = (index) => {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next : [{ value: '', label: 'All' }]);
  };

  return (
    <div className="filter-options-editor">
      <p className="filter-editor-hint">Value = filter key (e.g. mens). Leave value empty for &quot;All&quot;.</p>
      {rows.map((row, index) => (
        <div key={index} className="filter-option-row filter-category-row">
          <input
            type="text"
            value={row.value}
            placeholder="value (empty = All)"
            onChange={(e) => updateRow(index, 'value', e.target.value)}
          />
          <input
            type="text"
            value={row.label}
            placeholder="Display label"
            onChange={(e) => updateRow(index, 'label', e.target.value)}
          />
          <button type="button" className="filter-row-remove" onClick={() => removeRow(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="filter-add-row-btn" onClick={addRow}>
        + Add category
      </button>
    </div>
  );
}

function PriceRangeEditor({ options, onChange }) {
  const opts = options && typeof options === 'object' ? options : { min: 0, max: 2000, step: 50 };

  const set = (key, val) => onChange({ ...opts, [key]: Number(val) || 0 });

  return (
    <div className="filter-price-editor">
      <label>
        Min (₹)
        <input type="number" min={0} value={opts.min ?? 0} onChange={(e) => set('min', e.target.value)} />
      </label>
      <label>
        Max (₹)
        <input type="number" min={0} value={opts.max ?? 2000} onChange={(e) => set('max', e.target.value)} />
      </label>
      <label>
        Step
        <input type="number" min={1} value={opts.step ?? 50} onChange={(e) => set('step', e.target.value)} />
      </label>
    </div>
  );
}

function FilterOptionsPanel({ filter, onOptionsChange }) {
  const { filterType, options } = filter;

  if (filterType === 'price_range') {
    return <PriceRangeEditor options={options} onChange={onOptionsChange} />;
  }
  if (filterType === 'color_swatches') {
    return <ColorOptionsEditor options={options} onChange={onOptionsChange} />;
  }
  if (filterType === 'category_radio') {
    return <CategoryOptionsEditor options={options} onChange={onOptionsChange} />;
  }
  return (
    <ListOptionsEditor
      options={options}
      onChange={onOptionsChange}
      placeholder={filterType === 'checkbox_grid' ? 'e.g. M' : 'Option label'}
    />
  );
}

function AdminShopFiltersPage({ token }) {
  const [filters, setFilters] = useState([]);
  const [expandedKey, setExpandedKey] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    (async () => {
      setLoading(true);
      try {
        const data = await api.getAdminShopFilters(token);
        const list = cloneFilters(data.filters || []);
        setFilters(list);
        if (list.length) setExpandedKey(list[0].key);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const updateFilter = (index, patch) => {
    setFilters((prev) => prev.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const data = await api.saveAdminShopFilters(token, { filters });
      setFilters(cloneFilters(data.filters || filters));
      setMessage('Shop filters saved. Customers will see changes on the shop page.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const enabledCount = filters.filter((f) => f.enabled !== false).length;

  return (
    <AdminPageShell>
    <section className="admin-filters-page main-content">
      <header className="admin-filters-page-header">
        <div>
          <p className="admin-filters-eyebrow">Store customization</p>
          <h1 className="page-title">Shop filters</h1>
          <p className="page-lead">
            Turn filters on or off and edit options your customers see (sizes, colors, jewellery types, etc.).
          </p>
        </div>
        <div className="admin-filters-stats">
          <span>
            <strong>{enabledCount}</strong> active
          </span>
          <span>
            <strong>{filters.length}</strong> total
          </span>
        </div>
      </header>

      {message && <p className="ok-text flash-msg">{message}</p>}
      {error && <p className="error-text flash-msg">{error}</p>}

      {loading ? (
        <p className="admin-filters-loading">Loading filters…</p>
      ) : (
        <form className="admin-filters-layout" onSubmit={submit}>
          <div className="admin-filters-list">
            {filters.map((f, index) => {
              const isOpen = expandedKey === f.key;
              const isOn = f.enabled !== false;
              return (
                <article key={f.key} className={`admin-filter-card ${isOn ? '' : 'off'} ${isOpen ? 'open' : ''}`}>
                  <button
                    type="button"
                    className="admin-filter-card-toggle"
                    onClick={() => setExpandedKey(isOpen ? null : f.key)}
                  >
                    <span className={`admin-filter-status ${isOn ? 'on' : 'off'}`}>{isOn ? 'ON' : 'OFF'}</span>
                    <span className="admin-filter-card-title">{f.label || f.key}</span>
                    <span className="admin-filter-card-meta">{f.key}</span>
                    <span className="admin-filter-chevron" aria-hidden="true" />
                  </button>

                  {isOpen && (
                    <div className="admin-filter-card-body">
                      <div className="admin-filter-row">
                        <label className="admin-filter-switch">
                          <input
                            type="checkbox"
                            checked={isOn}
                            onChange={(e) => updateFilter(index, { enabled: e.target.checked })}
                          />
                          <span>Show on shop page</span>
                        </label>
                      </div>

                      <div className="admin-filter-row">
                        <label>
                          Display title
                          <input
                            value={f.label || ''}
                            onChange={(e) => updateFilter(index, { label: e.target.value })}
                            placeholder="Title customers see"
                          />
                        </label>
                      </div>

                      <div className="admin-filter-row">
                        <span className="admin-filter-type-badge">{f.filterType}</span>
                        <h4>Options</h4>
                        <FilterOptionsPanel
                          filter={f}
                          onOptionsChange={(options) => updateFilter(index, { options })}
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <aside className="admin-filters-sidebar">
            <div className="admin-filters-sidebar-card">
              <h3>Save changes</h3>
              <p>Click save after editing. Open your shop in another tab to preview (stay logged in as user).</p>
              <button type="submit" className="primary-btn admin-filters-save-btn" disabled={busy || !filters.length}>
                {busy ? 'Saving…' : 'Save all filters'}
              </button>
            </div>
            <div className="admin-filters-sidebar-card muted-card">
              <h4>Tips</h4>
              <ul>
                <li>Clothing: edit Size, Color, Fabric</li>
                <li>Jewellery: disable Size, add Metal / Type options</li>
                <li>Turn OFF filters you don&apos;t need</li>
              </ul>
            </div>
          </aside>
        </form>
      )}
    </section>
    </AdminPageShell>
  );
}

export default AdminShopFiltersPage;
