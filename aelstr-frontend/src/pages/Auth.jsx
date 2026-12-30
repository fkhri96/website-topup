import { useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { toastSuccess, toastInfo } from '../lib/alert.js';

function TextField({ label, ...inputProps }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required {...inputProps} />
    </div>
  );
}

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  // Halaman yang meminta login, misalnya /kelola
  const returnTo = useLocation().state?.from ?? '/';
  const { user, login, register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={returnTo} replace />;

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const goToVerify = (email) =>
    navigate(`/verifikasi?email=${encodeURIComponent(email)}`);

  const confirmTouched = form.password_confirmation.length > 0;
  const passwordsMatch = confirmTouched && form.password === form.password_confirmation;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin && form.password.length < 8) {
      return setError('Password minimal 8 karakter.');
    }
    if (!isLogin && !passwordsMatch) {
      return setError('Password dan ulangannya belum sama.');
    }

    setBusy(true);
    try {
      if (isLogin) {
        const u = await login({ email: form.email, password: form.password });
        toastSuccess('Login berhasil', `Selamat datang, ${u.name.split(' ')[0]}!`);
        navigate(returnTo, { replace: true });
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
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout page={mode}>
      <nav className="auth-switch tabs" aria-label="Masuk atau daftar" onClick={() => setError('')}>
        <Link to="/masuk" className="tab" aria-current={isLogin ? 'page' : undefined}>Masuk</Link>
        <Link to="/daftar" className="tab" aria-current={isLogin ? undefined : 'page'}>Daftar</Link>
      </nav>

      <h1>{isLogin ? 'Masuk ke akunmu' : 'Buat akun baru'}</h1>
      {!isLogin && <p className="auth-sub">Kode 6 digit untuk mengaktifkannya dikirim ke emailmu.</p>}

      {error && <p className="alert" role="alert">{error}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        {!isLogin && (
          <TextField
            label="Nama"
            type="text"
            placeholder="Nama kamu"
            maxLength={60}
            value={form.name}
            onChange={update('name')}
            autoComplete="name"
          />
        )}

        <TextField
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
          <div>
            <PasswordField
              label="Ulangi password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={update('password_confirmation')}
              placeholder="Ketik ulang password"
              autoComplete="new-password"
            />
            <small className={`match-text ${passwordsMatch ? 'ok' : 'bad'}`} aria-live="polite">
              {confirmTouched && (passwordsMatch ? 'Password sudah sama' : 'Password belum sama')}
            </small>
          </div>
        )}

        <button className="btn solid auth-submit" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar dan kirim kode'}
        </button>
      </form>

      <p className="auth-note">
        Top up tetap bisa tanpa akun. <Link to="/">Lihat katalog</Link>
      </p>
    </AuthLayout>
  );
}
