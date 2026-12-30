import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';
import { getSupabase, isConfigured } from '../lib/supabase.js';

const AuthContext = createContext(null);

const ERROR_MESSAGES = {
  invalid_credentials: 'Email atau password salah.',
  user_already_exists: 'Email sudah terdaftar. Silakan masuk.',
  email_exists: 'Email sudah terdaftar. Silakan masuk.',
  email_address_invalid: 'Alamat email tidak valid.',
  weak_password: 'Password terlalu lemah. Pakai minimal 8 karakter.',
  same_password: 'Password baru harus berbeda dari yang lama.',
  otp_expired: 'Kode salah atau sudah kedaluwarsa. Minta kode baru.',
  over_email_send_rate_limit: 'Terlalu sering meminta kode. Tunggu sebentar lalu coba lagi.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
};

function unwrap({ data, error }) {
  if (error) {
    const message = ERROR_MESSAGES[error.code];
    if (!message) console.error(error);
    throw Object.assign(new Error(message ?? 'Terjadi kesalahan, coba lagi.'), {
      isRateLimited: error.code === 'over_email_send_rate_limit',
    });
  }
  return data;
}

const toUser = (u) =>
  u ? { id: u.id, name: u.user_metadata?.name || u.email, email: u.email } : null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!isConfigured);
  const [adminId, setAdminId] = useState(null);
  const userId = user?.id;

  useEffect(() => {
    if (!isConfigured) return;

    // Dipanggil sekali saat sesi tersimpan dibaca, lalu setiap login, logout, dan sesi habis
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      setUser(toUser(session?.user));
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Hanya untuk menampilkan menu Kelola. Izin sebenarnya diperiksa di database.
  useEffect(() => {
    if (!userId) return;
    api.isAdmin()
      .then((yes) => setAdminId(yes ? userId : null))
      .catch(() => setAdminId(null));
  }, [userId]);

  // Daftar hanya membuat akun dan mengirim OTP, belum login
  const register = async ({ name, email, password }) => {
    const { user: u } = unwrap(
      await getSupabase().auth.signUp({ email, password, options: { data: { name: name.trim() } } })
    );
    // Untuk email yang sudah aktif, Supabase membalas sukses dengan identities kosong
    if (u?.identities?.length === 0) throw new Error(ERROR_MESSAGES.user_already_exists);
    return { email: u.email };
  };

  const verifyOtp = async (email, code) => {
    const { user: u } = unwrap(
      await getSupabase().auth.verifyOtp({ email, token: code, type: 'email' })
    );
    return toUser(u);
  };

  const resendOtp = async (email) => {
    unwrap(await getSupabase().auth.resend({ type: 'signup', email }));
    return { message: 'Kalau email terdaftar, kode baru sudah dikirim.' };
  };

  // Supabase membalas sukses juga untuk email yang tidak terdaftar, supaya tidak bisa ditebak
  const requestReset = async (email) => {
    unwrap(await getSupabase().auth.resetPasswordForEmail(email));
  };

  // Kode yang benar langsung membuat sesi login, yang dipakai untuk mengganti password
  const verifyReset = async (email, code) => {
    const { user: u } = unwrap(
      await getSupabase().auth.verifyOtp({ email, token: code, type: 'recovery' })
    );
    return toUser(u);
  };

  const changePassword = async (password) => {
    unwrap(await getSupabase().auth.updateUser({ password }));
  };

  const login = async ({ email, password }) => {
    const res = await getSupabase().auth.signInWithPassword({ email, password });

    if (res.error?.code === 'email_not_confirmed') {
      const { error } = await getSupabase().auth.resend({ type: 'signup', email });
      // Kalau baru saja dikirimi kode, kode terakhir masih bisa dipakai
      if (error && error.code !== 'over_email_send_rate_limit') unwrap({ error });

      const err = new Error('Email belum diverifikasi.');
      err.body = { needs_verification: true, email };
      throw err;
    }

    return toUser(unwrap(res).user);
  };

  const logout = async () => {
    // Hanya keluar dari perangkat ini
    await getSupabase().auth.signOut({ scope: 'local' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        isAdmin: Boolean(userId) && adminId === userId,
        register,
        verifyOtp,
        resendOtp,
        requestReset,
        verifyReset,
        changePassword,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
