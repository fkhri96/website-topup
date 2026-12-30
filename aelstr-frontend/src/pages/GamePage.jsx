import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import GameArt from '../components/GameArt.jsx';
import MethodPicker from '../components/MethodPicker.jsx';
import PayDialog from '../components/PayDialog.jsx';
import ProductSection from '../components/ProductSection.jsx';
import { QRIS } from '../data/payment.js';
import { useOrderPolling } from '../lib/useOrderPolling.js';

// Di atas jumlah ini, kelompok nominal ditampilkan satu per satu lewat tombol
const MAX_OPEN_SECTIONS = 3;

export default function GamePage() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [section, setSection] = useState('');
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState(QRIS);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [formError, setFormError] = useState({ field: '', text: '' });
  const [unpaidInvoice, setUnpaidInvoice] = useState('');
  const fieldsRef = useRef(null);

  useOrderPolling(order, setOrder);

  useEffect(() => {
    setGame(null);
    setSelected(null);
    setOrder(null);
    setForm({});
    setLoadError('');
    setFormError({ field: '', text: '' });
    setUnpaidInvoice('');

    let active = true;
    api.getGame(slug)
      .then((g) => {
        if (!active) return;
        setGame(g);
        setSelected(g.products[0] ?? null);
        setSection(g.products[0]?.section ?? '');
      })
      .catch((e) => {
        if (active) setLoadError(e.message);
      });
    return () => {
      active = false;
    };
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
    return (
      <div className="page">
        <p className="alert" role="alert">{loadError}</p>
        <Link to="/" className="btn ghost">Kembali ke katalog</Link>
      </div>
    );
  }
  if (!game) {
    return (
      <div className="page" aria-busy="true" aria-label="Memuat nominal">
        <div className="game-hero skeleton" />
        <div className="order-layout">
          <div className="card skeleton order-skeleton" />
          <div className="card skeleton order-skeleton" />
        </div>
      </div>
    );
  }

  const fields = game.input_fields;
  const fieldNames = fields.map((f) => f.label).join(' dan ');
  const showTabs = sections.length > MAX_OPEN_SECTIONS;
  const openSections = showTabs ? sections.filter(([title]) => title === section) : sections;

  const handleField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (formError.field === name) setFormError({ field: '', text: '' });
  };

  const handleBuy = async () => {
    setFormError({ field: '', text: '' });
    setUnpaidInvoice('');

    const missing = fields.find((f) => !form[f.name]?.trim());
    if (missing) {
      setFormError({ field: missing.name, text: `${missing.label} wajib diisi.` });
      fieldsRef.current.querySelector(`[name="${missing.name}"]`).focus();
      return;
    }

    setSubmitting(true);
    try {
      setOrder(await api.createOrder(selected.id, form));
    } catch (e) {
      setFormError({ field: '', text: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayClose = () => {
    if (order.status === 'pending') setUnpaidInvoice(order.invoice_code);
    setOrder(null);
  };

  return (
    <div className="page game-page">
      <nav className="crumbs" aria-label="Lokasi halaman">
        <Link to="/">Topup</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{game.name}</span>
      </nav>

      <header className="game-hero" style={{ '--game': game.color }}>
        <GameArt game={game} />
        <div className="game-hero-text">
          <h1>{game.name}</h1>
          <p>{game.publisher}</p>
          <p className="game-hero-how">Isi {fieldNames}, pilih nominal dan pembayaran, lalu bayar.</p>
        </div>
      </header>

      <div className="order-layout">
        <div className="order-main">
          <section className="card">
            <h2 className="step-title"><span>1</span> Data akun</h2>
            <div className="fields" ref={fieldsRef}>
              {fields.map((f) => (
                <AccountField
                  key={f.name}
                  field={f}
                  value={form[f.name] ?? ''}
                  error={formError.field === f.name ? formError.text : ''}
                  onChange={(value) => handleField(f.name, value)}
                />
              ))}
            </div>
            <p className="fields-note">Pastikan {fieldNames} sudah benar sebelum membayar.</p>
          </section>

          <section className="card">
            <h2 className="step-title"><span>2</span> Pilih nominal</h2>

            {sections.length === 0 && (
              <p className="muted">Nominal untuk game ini sedang kosong. Coba lagi nanti.</p>
            )}

            {showTabs && (
              <div className="section-tabs" role="group" aria-label="Kelompok nominal">
                {sections.map(([title]) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={title === section}
                    onClick={() => setSection(title)}
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}

            {openSections.map(([title, products]) => (
              <ProductSection
                key={`${game.slug}-${title}`}
                title={sections.length > 1 && !showTabs ? title : ''}
                products={products}
                selectedId={selected?.id}
                onSelect={setSelected}
              />
            ))}
          </section>

          <section className="card">
            <h2 className="step-title"><span>3</span> Pilih pembayaran</h2>
            <MethodPicker price={selected?.price} selectedId={method.id} onSelect={setMethod} />
            <p className="method-note">
              Total bayar ditambah kode unik Rp1 sampai Rp200 supaya pembayaranmu bisa dikenali.
            </p>
          </section>
        </div>

        {/* Di desktop berupa ringkasan di samping, di HP menjadi bar beli di bawah layar */}
        <aside className="checkout" aria-label="Ringkasan pesanan">
          <h2>Ringkasan pesanan</h2>
          <dl className="checkout-list">
            <div>
              <dt>Game</dt>
              <dd>{game.name}</dd>
            </div>
            {fields.map((f) => (
              <div key={f.name}>
                <dt>{f.label}</dt>
                <dd className={form[f.name] ? '' : 'empty'}>{form[f.name] || 'Belum diisi'}</dd>
              </div>
            ))}
            <div>
              <dt>Pembayaran</dt>
              <dd>{method.name}</dd>
            </div>
          </dl>

          {formError.text && <p className="alert" role="alert">{formError.text}</p>}
          {unpaidInvoice && (
            <p className="alert info" role="status">
              Pesanan <strong>{unpaidInvoice}</strong> tersimpan. Lanjutkan pembayarannya di{' '}
              <Link to="/transaksi" state={{ invoice: unpaidInvoice }}>Cek Transaksi</Link>.
            </p>
          )}

          <div className="checkout-pay">
            <p className="checkout-total">
              <span>{selected ? selected.name : 'Belum ada nominal'}</span>
              {selected && <strong>{rupiah(selected.price)}</strong>}
            </p>
            <button
              type="button"
              className="btn solid buy-btn"
              onClick={handleBuy}
              disabled={submitting || !selected}
            >
              {submitting ? 'Memproses...' : 'Bayar sekarang'}
            </button>
          </div>
        </aside>
      </div>

      {order && <PayDialog order={order} method={method} onClose={handlePayClose} />}
    </div>
  );
}

function AccountField({ field, value, error, onChange }) {
  const { name, label, type, options } = field;
  const shared = {
    name,
    value,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${name}-error` : undefined,
  };

  return (
    <label className="field">
      <span>{label}</span>
      {type === 'select' ? (
        <select {...shared} onChange={(e) => onChange(e.target.value)}>
          <option value="">Pilih {label}</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          inputMode={type === 'number' ? 'numeric' : 'text'}
          placeholder={`Masukkan ${label}`}
          maxLength={50}
          autoComplete="off"
          onChange={(e) =>
            onChange(type === 'number' ? e.target.value.replace(/\D/g, '') : e.target.value)
          }
        />
      )}
      {error && <small className="field-error" id={`${name}-error`}>{error}</small>}
    </label>
  );
}
