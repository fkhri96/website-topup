import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import GameArt from '../components/GameArt.jsx';
import PayDialog from '../components/PayDialog.jsx';
import { FIELD_LABELS, NUMERIC_FIELDS } from '../data/fields.js';

export default function GamePage() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setGame(null);
    setSelected(null);
    setOrder(null);
    setForm({});
    setLoadError('');

    api.getGame(slug)
      .then((g) => {
        setGame(g);
        setSelected(g.products?.[0] ?? null);
      })
      .catch((e) => setLoadError(e.message));
  }, [slug]);

  if (loadError) {
    return <div className="page"><p className="alert">{loadError}</p></div>;
  }
  if (!game) {
    return <div className="page"><p className="muted">Memuat...</p></div>;
  }

  const fields = game.input_fields ?? [];

  const handleBuy = async () => {
    setFormError('');

    if (!selected) {
      return setFormError('Pilih nominal dulu.');
    }
    for (const f of fields) {
      if (!form[f]?.trim()) {
        return setFormError(`${FIELD_LABELS[f] ?? f} wajib diisi.`);
      }
    }

    setSubmitting(true);
    try {
      setOrder(await api.createOrder(selected.id, form));
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayClose = () => {
    setFormError(`Catat kode ${order.invoice_code}. QR-nya bisa dibuka lagi di menu Cek Transaksi.`);
    setOrder(null);
  };

  return (
    <div className="page">
      <nav className="crumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{game.name}</span>
      </nav>

      <div className="game-layout">
        <aside className="game-summary">
          <div className="card">
            <div className="summary-head">
              <GameArt game={game} className="sm" />
              <div>
                <h1>{game.name}</h1>
                <p className="muted">{game.publisher} · Region Indonesia</p>
              </div>
            </div>

            <p className="notice">
              Pastikan {(FIELD_LABELS[fields[0]] ?? 'ID').toLowerCase()} sudah benar
              sebelum membayar. Akun wajib region Indonesia.
            </p>

            <div className="fields">
              {fields.map((f) => (
                <label key={f} className="field">
                  <span>{FIELD_LABELS[f] ?? f}</span>
                  <input
                    inputMode={NUMERIC_FIELDS.includes(f) ? 'numeric' : 'text'}
                    placeholder={f === 'zone_id' ? 'Contoh: 2234' : `Masukkan ${FIELD_LABELS[f] ?? f}`}
                    value={form[f] ?? ''}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Pembayaran</h2>
            <p className="muted small">
              Bayar dengan QRIS dari aplikasi bank atau e-wallet. QR dengan nominal yang sudah terisi muncul setelah klik "Beli sekarang".
            </p>
          </div>
        </aside>

        <section className="card">
          <div className="step-head">
            <span className="step">1</span>
            <h2 className="card-title">Pilih nominal</h2>
          </div>

          <div className="product-grid">
            {game.products.map((p) => (
              <button
                key={p.id}
                className={selected?.id === p.id ? 'product selected' : 'product'}
                onClick={() => setSelected(p)}
              >
                {p.badge && <span className="product-badge">{p.badge}</span>}
                <strong>{p.name}</strong>
                {p.bonus && <small>{p.bonus}</small>}
                <span className="price-row">
                  {p.discount_percent > 0 && <s>{rupiah(p.base_price)}</s>}
                  {p.discount_percent > 0 && (
                    <span className="off">{p.discount_percent}%</span>
                  )}
                </span>
                <span className="price">{rupiah(p.price)}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="buy-bar">
        <div className="buy-info">
          {selected ? (
            <>
              <span className="muted small">{selected.name} · QRIS & e-wallet</span>
              <strong className="buy-price">{rupiah(selected.price)}</strong>
            </>
          ) : (
            <span className="muted">Belum ada nominal dipilih</span>
          )}
        </div>
        <button className="btn solid buy-btn" onClick={handleBuy} disabled={submitting}>
          {submitting ? 'Memproses...' : 'Beli sekarang'}
        </button>
      </div>

      {formError && <p className="alert floating" role="alert">{formError}</p>}

      {order && <PayDialog order={order} onClose={handlePayClose} />}
    </div>
  );
}