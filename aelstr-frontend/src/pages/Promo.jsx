import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROMOS } from '../data/promos.js';

export default function Promo() {
  return (
    <div className="page promo-page">
      <div className="promo-head">
        <h1>Promo</h1>
        <p className="muted">
          Salin kode promo lalu pakai saat memilih nominal. Promo otomatis langsung terpasang tanpa kode.
        </p>
      </div>

      <div className="promo-grid">
        {PROMOS.map((p) => (
          <PromoCard key={p.id} promo={p} />
        ))}
      </div>

      {PROMOS.length === 0 && (
        <p className="muted">Belum ada promo saat ini. Cek lagi nanti ya.</p>
      )}

      <div className="promo-cta card">
        <div>
          <h2 className="card-title">Mau top up sekarang?</h2>
          <p className="muted small">Pilih game favoritmu dan dapatkan diamond dalam hitungan detik.</p>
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
        <span className="promo-auto">Otomatis, tidak perlu kode</span>
      )}
    </article>
  );
}