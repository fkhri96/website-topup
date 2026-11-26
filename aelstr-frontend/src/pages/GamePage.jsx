import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import GameArt from '../components/GameArt.jsx';

const FIELD_LABELS = {
  player_id: 'User ID',
  zone_id: 'Zone ID',
  server: 'Server',
  riot_id: 'Riot ID (Nama#Tag)',
};

export default function GamePage() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [payState, setPayState] = useState('pending');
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
      if (!form[f]) {
        return setFormError(`${FIELD_LABELS[f] ?? f} wajib diisi.`);
      }
    }
    if (!window.snap) {
      return setFormError('Sistem pembayaran belum siap. Refresh halaman lalu coba lagi.');
    }

    setSubmitting(true);
    try {
      const created = await api.createOrder({
        product_id: selected.id,
        player_id: form.player_id,
        zone_id: form.zone_id || null,
      });

      const { snap_token } = await api.createPayment(created.invoice_code);

      window.snap.pay(snap_token, {
        onSuccess: () => {
          setPayState('paid');
          setOrder(created);
        },
        onPending: () => {
          setPayState('pending');
          setOrder(created);
        },
        onError: () => {
          setFormError('Pembayaran gagal. Silakan coba lagi.');
        },
        onClose: () => {
          setFormError(
            `Pembayaran belum selesai. Kode ${created.invoice_code} tetap bisa dicek di menu Cek Transaksi.`
          );
        },
      });
    } catch (e) {
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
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
                    inputMode={f === 'riot_id' ? 'text' : 'numeric'}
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
              Pilih QRIS, GoPay, atau ShopeePay di jendela pembayaran yang muncul setelah klik "Beli sekarang".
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

      {formError && <p className="alert floating">{formError}</p>}

      {order && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <h2>{payState === 'paid' ? 'Pembayaran diterima' : 'Menunggu pembayaran'}</h2>
            <p className="muted">Kode invoice</p>
            <p className="invoice">{order.invoice_code}</p>
            <dl>
              <dt>Game</dt><dd>{order.game}</dd>
              <dt>Item</dt><dd>{order.product}</dd>
              <dt>Total</dt><dd>{rupiah(order.price)}</dd>
            </dl>
            <p className="muted small">
              Status final akan diperbarui otomatis. Cek lagi lewat menu Cek Transaksi.
            </p>
            <div className="modal-actions">
              <Link to="/transaksi" className="btn ghost" onClick={() => setOrder(null)}>
                Cek transaksi
              </Link>
              <button className="btn solid" onClick={() => setOrder(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}