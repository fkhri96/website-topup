import { Link } from 'react-router-dom';
import { INSTAGRAM, waLink } from '../data/contact.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/logo-wide.webp" alt="AelSTR" width="640" height="256" loading="lazy" />
          <p>Top up game dan voucher, bayar lewat QRIS.</p>
        </div>

        <nav aria-label="Menu bawah">
          <Link to="/">Topup</Link>
          <Link to="/transaksi">Cek Transaksi</Link>
          <Link to="/promo">Promo</Link>
        </nav>

        <div className="footer-contact">
          <p>Ada kendala dengan pesananmu?</p>
          <a className="btn ghost" href={waLink()} target="_blank" rel="noopener noreferrer">
            Chat WhatsApp
          </a>
          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
            Instagram {INSTAGRAM.handle}
          </a>
        </div>

        <p className="footer-legal">Nama dan gambar game milik penerbitnya masing-masing.</p>
      </div>
    </footer>
  );
}
