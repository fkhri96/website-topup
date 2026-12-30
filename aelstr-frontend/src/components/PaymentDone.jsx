import { Link } from 'react-router-dom';
import { rupiah } from '../api.js';
import { statusOf } from '../data/orderStatus.js';

export default function PaymentDone({ order }) {
  const { text, meaning } = statusOf(order);

  return (
    <div className="pay-done">
      <div className="slip">
        <div className="slip-body" role="status">
          {order.status !== 'failed' && (
            <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="m4 12.5 5.5 5.5L20 6.5" />
            </svg>
          )}
          <strong>{text}</strong>
          <p>{meaning}</p>
        </div>
        <div className="slip-stub">
          <span>{order.game}, {order.product}</span>
          <span>{rupiah(order.price)}</span>
          <strong>{order.invoice_code}</strong>
        </div>
      </div>
      <Link className="btn solid" to="/transaksi" state={{ invoice: order.invoice_code }}>
        Lihat status pesanan
      </Link>
    </div>
  );
}
