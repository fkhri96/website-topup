import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { INSTAGRAM, waLink } from '../data/contact.js';
import { confirmBox, toastSuccess } from '../lib/alert.js';
import Logo from './Logo.jsx';

export default function Navbar({ showAccount }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const yes = await confirmBox({
      title: 'Keluar dari akun?',
      text: 'Kamu bisa masuk lagi kapan saja.',
      confirmText: 'Ya, keluar',
      cancelText: 'Batal',
    });
    if (!yes) return;

    await logout();
    toastSuccess('Kamu sudah keluar', 'Sampai jumpa lagi di AelSTR!');
    navigate('/');
  };

  const firstName = user?.name?.split(' ')[0];

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="AelSTR beranda">
        <Logo className="brand-logo" />
      </Link>

      <nav className="topnav" aria-label="Menu utama">
        <NavLink to="/" end>Topup</NavLink>
        <NavLink to="/transaksi">Cek Transaksi</NavLink>
        <NavLink to="/promo">Promo</NavLink>
        {isAdmin && <NavLink to="/kelola">Kelola</NavLink>}
      </nav>

      <div className="topbar-right">
        <div className="social">
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="social-link wa"
            aria-label="Chat WhatsApp"
            title="WhatsApp"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.6-1.2.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.5 4c2.2.9 2.2.6 2.6.6s1.5-.6 1.7-1.2a2.1 2.1 0 0 0 .1-1.2c-.1-.1-.2-.2-.4-.3z"
              />
            </svg>
          </a>

          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            className="social-link ig"
            aria-label={`Instagram ${INSTAGRAM.handle}`}
            title={INSTAGRAM.handle}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
            </svg>
          </a>
        </div>

        <div className="topbar-actions">
          {user ? (
            <>
              <span className="user-chip">Hai, {firstName}</span>
              <button type="button" className="btn ghost" onClick={handleLogout}>
                Keluar
              </button>
            </>
          ) : showAccount && (
            <>
              <Link to="/masuk" className="btn ghost">Masuk</Link>
              <Link to="/daftar" className="btn solid">Daftar</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
