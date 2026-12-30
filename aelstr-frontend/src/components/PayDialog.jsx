import { useEffect, useRef } from 'react';
import PaymentDone from './PaymentDone.jsx';
import PaymentPanel from './PaymentPanel.jsx';

export default function PayDialog({ order, method, onClose }) {
  const ref = useRef(null);

  // showModal menangani tombol Escape dan menahan fokus di dalam dialog
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="pay-dialog" aria-labelledby="pay-title" onClose={onClose}>
      <div className="pay-head">
        <h2 id="pay-title">{order.status === 'pending' ? 'Bayar pesananmu' : 'Pesananmu'}</h2>
        <button type="button" className="pay-close" aria-label="Tutup" onClick={() => ref.current.close()}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {order.status === 'pending' ? (
        <PaymentPanel order={order} initialMethod={method} />
      ) : (
        <PaymentDone order={order} />
      )}
    </dialog>
  );
}
