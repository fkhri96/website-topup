import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { toastSuccess, toastError, toastInfo } from '../lib/alert.js';

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  );
}

function TextField({ icon, label, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <span className="input-icon">{icon}</span>
        <input {...inputProps} required />
      </div>
    </label>
  );
}

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState(0); // berubah setiap error, untuk memicu animasi getar
  const [busy, setBusy] = useState(false);

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const showError = (msg) => {
    setError(msg);
    setErrorKey((k) => k + 1);
  };

  const goToVerify = (email) =>
    navigate(`/verifikasi?email=${encodeURIComponent(email)}`);

  const confirmTouched = form.password_confirmation.length > 0;
  const passwordsMatch = confirmTouched && form.password === form.password_confirmation;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && form.password !== form.password_confirmation) {
      toastError('Password belum sama', 'Ketik ulang password dengan benar.');
      return showError('Konfirmasi password tidak sama.');
    }

    setBusy(true);
    try {
      if (isLogin) {
        const u = await login({ email: form.email, password: form.password });
        toastSuccess('Login berhasil', `Selamat datang, ${u.name.split(' ')[0]}!`);
        navigate('/', { replace: true });
      } else {
        const res = await register(form);
        toastSuccess('Akun dibuat', 'Kode OTP sudah dikirim ke email kamu.');
        goToVerify(res.email);
      }
    } catch (err) {
      if (err.body?.needs_verification) {
        toastInfo('Email belum diverifikasi', 'Kami kirim kode OTP baru ke email kamu.');
        goToVerify(err.body.email);
      } else {
        toastError(isLogin ? 'Gagal masuk' : 'Gagal daftar', err.message);
        showError(err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <img src="/logo.png" alt="AelSTR" className="auth-logo" />

        <div className="auth-tabs" role="tablist">
          <Link
            to="/masuk"
            role="tab"
            aria-selected={isLogin}
            className={`auth-tab ${isLogin ? 'active' : ''}`}
          >
            Masuk
          </Link>
          <Link
            to="/daftar"
            role="tab"
            aria-selected={!isLogin}
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
          >
            Daftar
          </Link>
        </div>

        <h1>{isLogin ? 'Selamat datang kembali' : 'Buat akun baru'}</h1>
        <p className="auth-sub">
          {isLogin
            ? 'Masuk untuk melihat riwayat top up dan promo khusus member.'
            : 'Daftar gratis. Kode verifikasi akan dikirim ke email kamu.'}
        </p>

        {error && (
          <p key={errorKey} className="alert auth-error">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <TextField
              icon={<IconUser />}
              label="Nama lengkap"
              type="text"
              placeholder="Nama kamu"
              value={form.name}
              onChange={update('name')}
              autoComplete="name"
            />
          )}

          <TextField
            icon={<IconMail />}
            label="Email"
            type="email"
            placeholder="nama@email.com"
            value={form.email}
            onChange={update('email')}
            autoComplete="email"
          />

          <PasswordField
            label="Password"
            name="password"
            value={form.password}
            onChange={update('password')}
            placeholder={isLogin ? 'Password kamu' : 'Minimal 8 karakter'}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            showMeter={!isLogin}
          />

          {!isLogin && (
            <>
              <PasswordField
                label="Ulangi password"
                name="password_confirmation"
                value={form.password_confirmation}
                onChange={update('password_confirmation')}
                placeholder="Ketik ulang password"
                autoComplete="new-password"
              />
              {confirmTouched && (
                <small className={`match-text ${passwordsMatch ? 'ok' : 'bad'}`}>
                  {passwordsMatch ? 'Password cocok' : 'Password belum sama'}
                </small>
              )}
            </>
          )}

          <button className="btn solid auth-submit" type="submit" disabled={busy}>
            {busy ? (
              <>
                <span className="spinner" />
                Memproses...
              </>
            ) : isLogin ? (
              'Masuk'
            ) : (
              'Daftar & kirim OTP'
            )}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? (
            <>Belum punya akun? <Link to="/daftar">Daftar sekarang</Link></>
          ) : (
            <>Sudah punya akun? <Link to="/masuk">Masuk</Link></>
          )}
        </p>
      </div>
    </div>
  );
}