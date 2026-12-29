import { Fragment, useState } from 'react';
import { api, rupiah } from '../api.js';
import QrisPayment from '../components/QrisPayment.jsx';
import { FIELD_LABELS } from '../data/fields.js';

const STATUS_LABEL = {
  pending: { text: 'Menunggu pembayaran', tone: 'wait' },
  paid: { text: 'Sudah dibayar', tone: 'info' },
  success: { text: 'Berhasil', tone: 'ok' },
  failed: { text: 'Gagal', tone: 'bad' },
};

const PAYMENT_LABEL = { qris: 'QRIS' };

export default function CheckOrder() {
  const [invoice, setInvoice] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);

    const code = invoice.trim();
    if (!code) {
      return setError('Masukkan kode invoice dulu.');
    }

    setLoading(true);
    try {
      const data = await api.getOrder(code);
      setOrder(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const status = order ? STATUS_LABEL[order.status] ?? { text: order.status, tone: 'info' } : null;

  return (
    <div className="page check-page">
      <div className="check-head">
        <h1>Cek transaksi</h1>
        <p className="muted">
          Masukkan kode invoice yang kamu terima setelah pemesanan, misalnya AEL-XXXXXXXX.
        </p>
      </div>

      <form className="check-form card" onSubmit={handleSubmit}>
        <label className="field">
          <span>Kode invoice</span>
          <input
            type="text"
            placeholder="AEL-XXXXXXXX"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value.toUpperCase())}
            autoComplete="off"
            spellCheck="false"
          />
        </label>
        <button className="btn solid check-btn" type="submit" disabled={loading}>
          {loading ? 'Mencari...' : 'Cek status'}
        </button>
      </form>

      {error && <p className="alert check-alert">{error}</p>}

      {order && (
        <div className="card order-result">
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

            {Object.entries(FIELD_LABELS).map(([field, label]) =>
              order.account[field] ? (
                <Fragment key={field}>
                  <dt>{label}</dt>
                  <dd>{order.account[field]}</dd>
                </Fragment>
              ) : null
            )}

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

          <p className="muted small order-note">
            Ada masalah dengan pesananmu? Hubungi CS kami lewat WhatsApp dan sertakan kode invoice di atas.
          </p>
        </div>
      )}
    </div>
  );
}