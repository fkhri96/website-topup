import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROMOS } from '../data/promos.js';

export default function Promo() {
  return (
    <div className="page promo-page">
      <div className="promo-head">
        <h1>Promo</h1>
        <p className="muted">Potongan harga dan bonus yang sedang berjalan di AelSTR.</p>
      </div>

      <div className="promo-grid">
        {PROMOS.map((p) => (
          <PromoCard key={p.id} promo={p} />
        ))}
      </div>

      {PROMOS.length === 0 && (
        <div className="card promo-empty">
          <h2>Belum ada promo saat ini</h2>
          <p className="muted">Semua harga di katalog sudah harga akhir, tanpa kode tambahan.</p>
        </div>
      )}

      <div className="promo-cta card">
        <div>
          <h2 className="card-title">Mau top up sekarang?</h2>
          <p className="muted small">Pilih game favoritmu, lalu bayar lewat QRIS.</p>
        </div>
        <Link to="/" className="btn solid">Lihat katalog</Link>
      </div>
    </div>
  );
}

function PromoCard({ promo }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Browser lama atau tanpa izin clipboard, kode tetap bisa disalin manual
    }
  };

  return (
    <article className={`promo-card tone-${promo.tone}`}>
      <div className="promo-top">
        <span className="promo-tag">{promo.tag}</span>
        {promo.until && <span className="promo-until">s.d. {promo.until}</span>}
      </div>

      <h3>{promo.title}</h3>
      <p className="muted">{promo.desc}</p>

      {promo.code ? (
        <button className="promo-code" onClick={copyCode} aria-label={`Salin kode ${promo.code}`}>
          <span>{promo.code}</span>
          <small>{copied ? 'Tersalin!' : 'Salin'}</small>
        </button>
      ) : (
        <span className="promo-auto">Tidak perlu kode</span>
      )}
    </article>
  );
}