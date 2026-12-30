import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import { badgeOf } from '../data/orderStatus.js';
import { timeAgo } from '../lib/timeAgo.js';

/** Pesanan milik akun yang sedang login. current adalah pesanan yang detailnya sedang dibuka. */
export default function OrderHistory({ current, onSelect }) {
  const [orders, setOrders] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Diambil lagi saat pesanan lain dibuka atau statusnya berubah, supaya yang sudah lunas
  // tidak kembali tertulis belum dibayar
  useEffect(() => {
    let active = true;
    api.getMyOrders()
      .then((next) => {
        if (!active) return;
        setOrders(next);
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt, current?.invoice_code, current?.status]);

  const handleReload = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  return (
    <section className="history">
      <h2>Pesananmu</h2>

      {failed && (
        <div className="alert catalog-error" role="alert">
          <p>Riwayat pesanan gagal dimuat.</p>
          <button type="button" className="btn ghost" onClick={handleReload}>Muat ulang</button>
        </div>
      )}

      {!orders && !failed && (
        <div role="status">
          <span className="sr-only">Memuat riwayat pesanan</span>
          <div className="card skeleton history-skeleton" />
        </div>
      )}

      {orders?.length === 0 && (
        <div className="card catalog-empty">
          <p>Belum ada pesanan. Pesanan yang kamu buat saat login akan muncul di sini.</p>
          <Link to="/" className="btn ghost">Pilih game</Link>
        </div>
      )}

      {orders?.length > 0 && (
        <ul className="history-list">
          {orders.map((saved) => {
            // Detail yang terbuka dipantau terus, jadi statusnya bisa lebih baru dari daftar ini
            const order = saved.invoice_code === current?.invoice_code ? current : saved;
            const badge = badgeOf(order);

            return (
              <li key={order.invoice_code}>
                <button
                  type="button"
                  className="history-item"
                  aria-current={order === current ? 'true' : undefined}
                  onClick={() => onSelect(order)}
                >
                  <span className="history-name">
                    <strong>{order.product}</strong>
                    <span>{order.game}</span>
                    <span>{timeAgo(order.created_at)}</span>
                  </span>
                  <span className="history-side">
                    <strong>{rupiah(order.price)}</strong>
                    <span className={`status-badge ${badge.tone}`}>{badge.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
