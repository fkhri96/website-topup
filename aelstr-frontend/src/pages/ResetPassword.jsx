import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
import NewPasswordFields from '../components/NewPasswordFields.jsx';
import OtpField, { OTP_LENGTH } from '../components/OtpField.jsx';
import ResendButton from '../components/ResendButton.jsx';
import TextField from '../components/TextField.jsx';
import { toastSuccess } from '../lib/alert.js';
import { checkNewPassword } from '../lib/password.js';

/**
 * Langkahnya disimpan di riwayat browser, bukan di state React. Di HP, tab bisa dimuat ulang
 * saat pembeli membuka aplikasi email, dan langkahnya tidak boleh kembali ke awal.
 */
export default function ResetPassword() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user, ready } = useAuth();

  const goTo = (step, email, note) => navigate('/lupa-password', { state: { step, email, note } });

  if (!ready) return null;
  if (state?.step === 'password' && user?.email === state.email) return <PasswordStep />;
  if (state?.step === 'code') {
    return (
      <CodeStep
        email={state.email}
        note={state.note}
        onVerified={(email) => navigate('/lupa-password', { replace: true, state: { step: 'password', email } })}
      />
    );
  }
  return <EmailStep initialEmail={state?.email ?? user?.email ?? ''} onSent={(email, note) => goTo('code', email, note)} />;
}

function EmailStep({ initialEmail, onSent }) {
  const { requestReset } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const target = email.trim().toLowerCase();
    try {
      await requestReset(target);
      onSent(target);
    } catch (err) {
      // Kode yang terakhir dikirim masih bisa dipakai, jadi jangan tertahan di sini
      if (err.isRateLimited) onSent(target, 'Belum bisa mengirim kode baru. Kalau kode sebelumnya sudah kamu terima, masukkan di sini.');
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="login">
      <h1>Lupa password?</h1>
      <p className="auth-sub">Masukkan email akunmu. Kami kirim kode untuk membuat password baru.</p>

      {error && <p className="alert" role="alert">{error}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <TextField
          label="Email"
          type="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          autoFocus
        />
        <button className="btn solid auth-submit" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Mengirim...' : 'Kirim kode'}
        </button>
      </form>

      <p className="auth-note">Sudah ingat? <Link to="/masuk">Masuk</Link></p>
    </AuthLayout>
  );
}

function CodeStep({ email, note, onVerified }) {
  const { requestReset, verifyReset } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(note ?? '');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const user = await verifyReset(email, code);
      onVerified(user.email);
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
      await requestReset(email);
      setInfo('Kalau email terdaftar, kode baru sudah dikirim.');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  return (
    <AuthLayout page="login">
      <h1>Masukkan kode reset</h1>
      <p className="auth-sub">
        Kalau <strong>{email}</strong> terdaftar, kode 6 digit sudah dikirim ke sana dan berlaku 5 menit.
        Cek folder spam kalau belum terlihat.
      </p>

      {error && <p className="alert" role="alert">{error}</p>}
      {info && <p className="alert info" role="status">{info}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <OtpField label="Kode reset" value={code} onChange={setCode} />
        <button className="btn solid auth-submit" type="submit" disabled={busy || code.length !== OTP_LENGTH}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Memeriksa...' : 'Lanjut'}
        </button>
      </form>

      <div className="auth-links">
        <ResendButton onResend={handleResend} />
        <Link to="/lupa-password" state={{ email }}>Ganti email</Link>
      </div>
    </AuthLayout>
  );
}

function PasswordStep() {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = checkNewPassword(password, confirmation);
    setError(problem);
    if (problem) return;

    setBusy(true);
    try {
      await changePassword(password);
      toastSuccess('Password diganti', 'Kamu sudah masuk dengan password baru.');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout page="login">
      <h1>Buat password baru</h1>
      <p className="auth-sub">Untuk akun <strong>{user.email}</strong>.</p>

      {error && <p className="alert" role="alert">{error}</p>}

      <form className="auth-form" onSubmit={handleSubmit}>
        {/* Memberi tahu pengelola password akun mana yang diganti */}
        <input type="email" name="email" value={user.email} autoComplete="username" readOnly hidden />
        <NewPasswordFields
          label="Password baru"
          password={password}
          confirmation={confirmation}
          onPassword={setPassword}
          onConfirmation={setConfirmation}
          autoFocus
        />
        <button className="btn solid auth-submit" type="submit" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {busy ? 'Menyimpan...' : 'Simpan password baru'}
        </button>
      </form>
    </AuthLayout>
  );
}
