import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { toastSuccess, toastError } from '../lib/alert.js';

const RESEND_SECONDS = 60;

export default function Verify() {
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <img src="/logo.png" alt="AelSTR" className="auth-logo" />
          <h1>Verifikasi email</h1>
          <p className="auth-sub">Email tidak ditemukan. Silakan daftar atau masuk lagi.</p>
          <p className="auth-switch">
            <Link to="/daftar">Ke halaman daftar</Link>
          </p>
        </div>
      </div>
    );
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (code.length !== 6) {
      return setError('Kode OTP harus 6 digit.');
    }

    setBusy(true);
    try {
      const u = await verifyOtp(email, code);
      toastSuccess('Email terverifikasi', `Selamat datang, ${u.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      toastError('Verifikasi gagal', err.message);
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    try {
      const res = await resendOtp(email);
      toastSuccess('Kode baru terkirim', 'Cek kotak masuk atau folder spam.');
      setInfo(res.message);
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      toastError('Gagal kirim ulang', err.message);
      setError(err.message);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <img src="/logo.png" alt="AelSTR" className="auth-logo" />

        <h1>Masukkan kode OTP</h1>
        <p className="auth-sub">
          Kami sudah mengirim kode 6 digit ke <strong>{email}</strong>.
          Kode berlaku 5 menit.
        </p>

        {error && <p className="alert auth-error">{error}</p>}
        {info && <p className="info">{info}</p>}

        <form className="auth-form" onSubmit={handleVerify}>
          <input
            className="otp-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            autoFocus
          />

          <button
            className="btn solid auth-submit"
            type="submit"
            disabled={busy || code.length !== 6}
          >
            {busy ? (
              <>
                <span className="spinner" />
                Memverifikasi...
              </>
            ) : (
              'Verifikasi'
            )}
          </button>
        </form>

        <div className="resend-row">
          <span className="muted small">Belum menerima kode?</span>
          <button
            type="button"
            className="link-btn"
            onClick={handleResend}
            disabled={cooldown > 0}
          >
            {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : 'Kirim ulang kode'}
          </button>
        </div>

        <p className="auth-switch">
          Email salah? <Link to="/daftar">Daftar ulang</Link>
        </p>
      </div>
    </div>
  );
}