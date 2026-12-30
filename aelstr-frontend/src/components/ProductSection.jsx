import { useState } from 'react';
import { rupiah } from '../api.js';
import { splitProductName } from '../lib/productName.js';

const VISIBLE = 12;

export default function ProductSection({ title, products, selectedId, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? products : products.slice(0, VISIBLE);

  return (
    <section className="product-section">
      {title && <h3>{title}</h3>}

      <div className="product-grid">
        {shown.map((p) => (
          <ProductCard key={p.id} product={p} selected={selectedId === p.id} onSelect={onSelect} />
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

function ProductCard({ product, selected, onSelect }) {
  const { amount, unit, bonus } = splitProductName(product.name);

  return (
    <button type="button" className="product" aria-pressed={selected} onClick={() => onSelect(product)}>
      <span className="product-name">
        {amount && <strong>{amount} </strong>}
        <span>{unit}</span>
      </span>
      {bonus && <small>{bonus}</small>}
      <span className="price">{rupiah(product.price)}</span>
      {selected && (
        <svg className="product-check" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      )}
    </button>
  );
}
