import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import OrderHistory from '../components/OrderHistory.jsx';
import PaymentPanel from '../components/PaymentPanel.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { waLink } from '../data/contact.js';
import { badgeOf, ORDER_STATUS } from '../data/orderStatus.js';
import { useOrderPolling } from '../lib/useOrderPolling.js';

export default function CheckOrder() {
  const { state } = useLocation();
  const { user, ready } = useAuth();
  const resultRef = useRef(null);
  const [invoice, setInvoice] = useState(state?.invoice ?? '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(state?.invoice));
  const [error, setError] = useState('');

  useOrderPolling(order, setOrder);

  const fetchOrder = useCallback((code) => {
    api.getOrder(code)
      .then(setOrder)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Kode dari beranda atau halaman game langsung dicari
  useEffect(() => {
    if (state?.invoice) fetchOrder(state.invoice);
  }, [state, fetchOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    const code = invoice.trim();
    if (!code) {
      return setError('Masukkan kode invoice dulu.');
    }

    setLoading(true);
    fetchOrder(code);
  };

  // Detailnya muncul di atas daftar, jadi layar dan fokus dipindahkan ke sana
  const openOrder = (next) => {
    setError('');
    setInvoice(next.invoice_code);
    setOrder(next);
    requestAnimationFrame(() => {
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView();
    });

    // Daftarnya bisa sudah lama terbuka. Statusnya dipastikan lagi supaya pesanan yang lunas tidak dibayar dua kali.
    api.getOrder(next.invoice_code)
      .then((fresh) => setOrder((shown) => (shown?.invoice_code === fresh.invoice_code ? fresh : shown)))
      .catch(() => {});
  };

  const status = order ? badgeOf(order) : null;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Cek transaksi</h1>
        <p>Kode invoice muncul di layar pembayaran, misalnya AEL-XXXXXXXX.</p>
      </header>

      <div className="check-layout">
        <div>
          <form className="invoice-form card" onSubmit={handleSubmit}>
            <label className="field">
              <span>Kode invoice</span>
              <input
                className="invoice-input"
                type="text"
                placeholder="AEL-XXXXXXXX"
                value={invoice}
                onChange={(e) => setInvoice(e.target.value.toUpperCase())}
                autoComplete="off"
                spellCheck="false"
              />
            </label>
            <button className="btn solid" type="submit" disabled={loading}>
              {loading ? 'Mencari...' : 'Cek status'}
            </button>
          </form>

          {error && <p className="alert check-alert" role="alert">{error}</p>}

          {order && (
            <section
              ref={resultRef}
              tabIndex={-1}
              className="card order-result"
              aria-label={`Pesanan ${order.invoice_code}`}
            >
              <div className="order-top">
                <div>
                  <p className="muted small">Kode invoice</p>
                  <p className="invoice">{order.invoice_code}</p>
                </div>
                <span className={`status-badge ${status.tone}`} role="status">{status.text}</span>
              </div>

              <dl className="order-detail">
                <dt>Game</dt>
                <dd>{order.game}</dd>

                <dt>Item</dt>
                <dd>{order.product}</dd>

                {order.account.map(({ label, value }) => (
                  <Fragment key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </Fragment>
                ))}

                <dt>Total</dt>
                <dd>{rupiah(order.price)}</dd>

                <dt>Tanggal pesan</dt>
                <dd>
                  {new Date(order.created_at).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </dd>
              </dl>

              {order.status === 'pending' && (
                <section className="order-pay">
                  <h2>Belum bayar?</h2>
                  <PaymentPanel order={order} />
                </section>
              )}
            </section>
          )}

          {user && <OrderHistory key={user.id} current={order} onSelect={openOrder} />}
          {ready && !user && (
            <p className="history-guest">
              Punya akun? <Link to="/masuk" state={{ from: '/transaksi' }}>Masuk</Link> untuk melihat
              pesanan yang kamu buat saat login.
            </p>
          )}
        </div>

        <aside className="status-guide">
          <h2>Arti status pesanan</h2>
          <dl>
            {Object.entries(ORDER_STATUS).map(([key, { text, tone, meaning }]) => (
              <div key={key}>
                <dt><span className={`status-badge ${tone}`}>{text}</span></dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
          <a
            className="btn ghost"
            href={waLink(order ? `Halo, saya mau tanya soal pesanan ${order.invoice_code}` : '')}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tanya CS di WhatsApp
          </a>
        </aside>
      </div>
    </div>
  );
}
