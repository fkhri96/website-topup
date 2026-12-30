import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import NewPasswordFields from '../components/NewPasswordFields.jsx';
import PasswordField from '../components/PasswordField.jsx';
import TextField from '../components/TextField.jsx';
import { toastSuccess, toastInfo } from '../lib/alert.js';
import { checkNewPassword } from '../lib/password.js';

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

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const update = (key) => (e) => set(key)(e.target.value);

  const goToVerify = (email) =>
    navigate(`/verifikasi?email=${encodeURIComponent(email)}`);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const problem = isLogin ? '' : checkNewPassword(form.password, form.password_confirmation);
    setError(problem);
    if (problem) return;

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

        {isLogin ? (
          <div>
            <PasswordField
              label="Password"
              name="password"
              value={form.password}
              onChange={update('password')}
              placeholder="Password kamu"
              autoComplete="current-password"
            />
            <Link to="/lupa-password" state={{ email: form.email }} className="link-btn">Lupa password?</Link>
          </div>
        ) : (
          <NewPasswordFields
            label="Password"
            password={form.password}
            confirmation={form.password_confirmation}
            onPassword={set('password')}
            onConfirmation={set('password_confirmation')}
          />
        )}

        <button className="btn solid auth-submit" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar dan kirim kode'}
        </button>
      </form>

      <p className="auth-note">
        Top up tetap bisa tanpa akun, tapi pesanannya tidak masuk riwayat. <Link to="/">Lihat katalog</Link>
      </p>
    </AuthLayout>
  );
}
