import { Fragment, useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import QrisPayment from '../components/QrisPayment.jsx';
import { waLink } from '../data/contact.js';

const STATUS = {
  pending: {
    text: 'Menunggu pembayaran',
    tone: 'wait',
    meaning: 'Pembayaranmu belum kami terima. QR-nya bisa dibuka lagi di halaman ini.',
  },
  paid: {
    text: 'Sudah dibayar',
    tone: 'info',
    meaning: 'Pembayaran sudah kami terima dan pesananmu sedang diproses.',
  },
  success: {
    text: 'Berhasil',
    tone: 'ok',
    meaning: 'Item sudah masuk ke akunmu, atau kode voucher sudah dikirim.',
  },
  failed: {
    text: 'Gagal',
    tone: 'bad',
    meaning: 'Pesanan tidak bisa diproses. Hubungi CS dan sertakan kode invoice.',
  },
};

const PAYMENT_LABEL = { qris: 'QRIS' };

export default function CheckOrder() {
  const { state } = useLocation();
  const [invoice, setInvoice] = useState(state?.invoice ?? '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(state?.invoice));
  const [error, setError] = useState('');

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

  const status = order ? STATUS[order.status] ?? { text: order.status, tone: 'info' } : null;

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
            <section className="card order-result" aria-label={`Pesanan ${order.invoice_code}`}>
              <div className="order-top">
                <div>
                  <p className="muted small">Kode invoice</p>
                  <p className="invoice">{order.invoice_code}</p>
                </div>
                <span className={`status-badge ${status.tone}`}>{status.text}</span>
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

                <dt>Metode bayar</dt>
                <dd>{PAYMENT_LABEL[order.payment_method] ?? order.payment_method}</dd>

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
                  <QrisPayment order={order} />
                </section>
              )}
            </section>
          )}
        </div>

        <aside className="status-guide">
          <h2>Arti status pesanan</h2>
          <dl>
            {Object.entries(STATUS).map(([key, { text, tone, meaning }]) => (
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
