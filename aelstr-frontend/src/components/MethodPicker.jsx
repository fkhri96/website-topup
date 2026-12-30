import { rupiah } from '../api.js';
import { PAYMENT_METHODS } from '../data/payment.js';
import SelectedCheck from './SelectedCheck.jsx';

export default function MethodPicker({ price, selectedId, onSelect }) {
  return (
    <div className="method-grid" role="group" aria-label="Cara bayar">
      {PAYMENT_METHODS.map((m) => (
        <button
          key={m.id}
          type="button"
          className="product method"
          aria-pressed={m.id === selectedId}
          onClick={() => onSelect(m)}
        >
          <span className="method-logo">
            <img src={m.logo} alt={m.name} width="76" height="28" />
          </span>
          <span className="method-text">
            {price && <strong>{rupiah(price)}</strong>}
            <small>{m.hint}</small>
          </span>
          {m.id === selectedId && <SelectedCheck />}
        </button>
      ))}
    </div>
  );
}
