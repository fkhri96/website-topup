import { rupiah } from '../api.js';
import { isExpired, statusOf } from '../data/orderStatus.js';
import { timeAgo } from '../lib/timeAgo.js';
import CopyButton from './CopyButton.jsx';

/** Tombol yang tersedia untuk status pesanan saat ini. Yang pertama adalah tindakan utamanya. */
function actionsFor(order) {
  const total = rupiah(order.total);
  const cancel = (text) => ({
    to: 'failed',
    label: 'Batalkan',
    done: 'Pesanan dibatalkan.',
    confirm: { title: `Batalkan ${order.invoice_code}?`, text, confirmText: 'Ya, batalkan', cancelText: 'Kembali' },
  });

  switch (order.status) {
    case 'paid':
      return [
        { to: 'success', label: 'Sudah dikirim', done: 'Pesanan selesai. Salah tekan? Buka tab Selesai.' },
        // Hanya untuk yang ditandai dengan tangan. Pembayaran yang terdeteksi sendiri memang sudah masuk.
        ...(order.paid_via === 'Manual'
          ? [{ to: 'pending', label: 'Belum dibayar', done: 'Kembali menunggu pembayaran.' }]
          : []),
        cancel(`${total} sudah dibayar. Uangnya harus kamu kembalikan sendiri ke pembeli.`),
      ];
    case 'pending':
      return [
        {
          to: 'paid',
          label: 'Tandai dibayar',
          done: 'Pesanan pindah ke Perlu dikirim.',
          confirm: {
            title: `${total} sudah masuk?`,
            text: 'Cek dulu di DANA, GoPay, atau SeaBank. Nominalnya harus persis sama.',
            confirmText: 'Ya, sudah masuk',
            cancelText: 'Kembali',
          },
        },
        cancel('Pembeli akan melihat pesanannya gagal.'),
      ];
    case 'success':
      return [{ to: 'paid', label: 'Belum dikirim', done: 'Pesanan kembali ke Perlu dikirim.' }];
    default:
      return [{ to: order.paid_at ? 'paid' : 'pending', label: 'Kembalikan', done: 'Pesanan dikembalikan.' }];
  }
}

export default function AdminOrder({ order, showStatus, busy, onAction }) {
  const status = statusOf(order);
  const isDone = order.status === 'success' || order.status === 'failed';

  return (
    <li className="card admin-order">
      <div className="admin-order-head">
        <h3>{order.product}</h3>
        <p>{order.game}</p>
        {showStatus && <span className={`status-badge ${status.tone}`}>{status.text}</span>}
      </div>

      <dl className="admin-account">
        {order.account.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <strong>{value}</strong>
              <CopyButton
                value={value}
                className="btn ghost admin-copy"
                label={<>Salin<span className="sr-only"> {label}</span></>}
              />
            </dd>
          </div>
        ))}
      </dl>

      <dl className="order-detail admin-detail">
        <dt>Invoice</dt>
        <dd>{order.invoice_code}</dd>
        <dt>Total</dt>
        <dd>{rupiah(order.total)}</dd>
        {order.paid_at ? (
          <>
            <dt>Dibayar</dt>
            <dd>{timeAgo(order.paid_at)}, {order.paid_via === 'Manual' ? 'ditandai manual' : `lewat ${order.paid_via}`}</dd>
          </>
        ) : (
          <>
            <dt>Dipesan</dt>
            <dd>{timeAgo(order.created_at)}{order.status === 'pending' && isExpired(order) && ', lewat batas bayar'}</dd>
          </>
        )}
      </dl>

      <div className="admin-actions">
        {actionsFor(order).map((action, i) => (
          <button
            key={action.to}
            type="button"
            className={`btn ${i === 0 && !isDone ? 'solid' : 'ghost'}`}
            disabled={busy}
            onClick={() => onAction(action)}
          >
            {action.label}
          </button>
        ))}
      </div>
    </li>
  );
}
