import { useState } from 'react';
import { rupiah } from '../api.js';

const VISIBLE = 12;

export default function ProductSection({ title, products, selectedId, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? products : products.slice(0, VISIBLE);

  return (
    <section className="product-section">
      {title && <h3>{title}</h3>}

      <div className="product-grid">
        {shown.map((p) => (
          <button
            key={p.id}
            type="button"
            className={selectedId === p.id ? 'product selected' : 'product'}
            aria-pressed={selectedId === p.id}
            onClick={() => onSelect(p)}
          >
            <strong>{p.name}</strong>
            <span className="price">{rupiah(p.price)}</span>
          </button>
        ))}
      </div>

      {products.length > VISIBLE && (
        <button
          type="button"
          className="btn ghost more-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? 'Tampilkan lebih sedikit' : `Lihat semua ${products.length} nominal`}
        </button>
      )}
    </section>
  );
}
