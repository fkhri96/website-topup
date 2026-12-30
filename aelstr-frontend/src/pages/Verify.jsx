import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import { toastSuccess } from '../lib/alert.js';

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
      <AuthLayout page="verify">
        <h1>Kode ini untuk email yang mana?</h1>
        <p className="auth-sub">Daftar atau masuk dulu, lalu kode OTP dikirim ke email kamu.</p>
        <Link to="/masuk" className="btn solid auth-submit">Ke halaman masuk</Link>
      </AuthLayout>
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
      setInfo(res.message);
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout page="verify">
      <h1>Masukkan kode OTP</h1>
      <p className="auth-sub">
        Kode 6 digit sudah dikirim ke <strong>{email}</strong> dan berlaku 5 menit.
        Cek folder spam kalau belum terlihat.
      </p>

      {error && <p className="alert" role="alert">{error}</p>}
      {info && <p className="alert ok" role="status">{info}</p>}

      <form className="auth-form" onSubmit={handleVerify}>
        <div className="field">
          <label htmlFor="otp">Kode OTP</label>
          <div className="otp">
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              autoFocus
            />
            <div className="otp-slots" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className={i === Math.min(code.length, 5) ? 'active' : ''}>
                  <b>{code[i]}</b>
                </span>
              ))}
            </div>
          </div>
        </div>

        <button className="btn solid auth-submit" type="submit" disabled={busy || code.length !== 6}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Memverifikasi...' : 'Verifikasi'}
        </button>
      </form>

      <div className="auth-links">
        <button type="button" className="link-btn" onClick={handleResend} disabled={cooldown > 0}>
          {cooldown > 0 ? `Kirim ulang kode dalam ${cooldown} detik` : 'Kirim ulang kode'}
        </button>
        <Link to="/daftar">Ganti email</Link>
      </div>
    </AuthLayout>
  );
}
