import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import GameArt from '../components/GameArt.jsx';
import PayDialog from '../components/PayDialog.jsx';
import ProductSection from '../components/ProductSection.jsx';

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

  const sections = useMemo(() => {
    const groups = new Map();
    for (const p of game?.products ?? []) {
      if (!groups.has(p.section)) groups.set(p.section, []);
      groups.get(p.section).push(p);
    }
    return [...groups];
  }, [game]);

  if (loadError) {
    return <div className="page"><p className="alert">{loadError}</p></div>;
  }
  if (!game) {
    return <div className="page"><p className="muted">Memuat...</p></div>;
  }

  const fields = game.input_fields;

  const handleBuy = async () => {
    setFormError('');

    if (!selected) {
      return setFormError('Pilih nominal dulu.');
    }
    for (const f of fields) {
      if (!form[f.name]?.trim()) {
        return setFormError(`${f.label} wajib diisi.`);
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
                <p className="muted">{game.publisher}</p>
              </div>
            </div>

            <p className="notice">
              Pastikan {fields.map((f) => f.label).join(' dan ')} sudah benar sebelum membayar.
            </p>

            <div className="fields">
              {fields.map((f) => (
                <AccountField
                  key={f.name}
                  field={f}
                  value={form[f.name] ?? ''}
                  onChange={(value) => setForm((prev) => ({ ...prev, [f.name]: value }))}
                />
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

          {sections.length === 0 && (
            <p className="muted">Nominal untuk game ini sedang kosong. Coba lagi nanti.</p>
          )}
          {sections.map(([title, products]) => (
            <ProductSection
              key={`${game.slug}-${title}`}
              title={sections.length > 1 ? title : ''}
              products={products}
              selectedId={selected?.id}
              onSelect={setSelected}
            />
          ))}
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

function AccountField({ field, value, onChange }) {
  const { label, type, options } = field;

  return (
    <label className="field">
      <span>{label}</span>
      {type === 'select' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Pilih {label}</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          inputMode={type === 'number' ? 'numeric' : 'text'}
          placeholder={`Masukkan ${label}`}
          maxLength={50}
          value={value}
          onChange={(e) =>
            onChange(type === 'number' ? e.target.value.replace(/\D/g, '') : e.target.value)
          }
        />
      )}
    </label>
  );
}
