import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import OtpField, { OTP_LENGTH } from '../components/OtpField.jsx';
import ResendButton from '../components/ResendButton.jsx';
import { toastSuccess } from '../lib/alert.js';

export default function Verify() {
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useAuth();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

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

    if (code.length !== OTP_LENGTH) {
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
      return true;
    } catch (err) {
      setError(err.message);
      return false;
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
        <OtpField label="Kode OTP" value={code} onChange={setCode} />

        <button className="btn solid auth-submit" type="submit" disabled={busy || code.length !== OTP_LENGTH}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Memverifikasi...' : 'Verifikasi'}
        </button>
      </form>

      <div className="auth-links">
        <ResendButton onResend={handleResend} />
        <Link to="/daftar">Ganti email</Link>
      </div>
    </AuthLayout>
  );
}
