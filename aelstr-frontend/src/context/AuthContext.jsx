import { createContext, useContext, useEffect, useState } from 'react';
import { api, TOKEN_STORAGE_KEY } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setReady(true);
      return;
    }

    api.me()
      .then((res) => setUser(res.user))
      .catch(() => localStorage.removeItem(TOKEN_STORAGE_KEY))
      .finally(() => setReady(true));
  }, []);

  const saveSession = ({ user: u, token }) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setUser(u);
  };

  // Daftar hanya membuat akun dan mengirim OTP, belum login
  const register = (payload) => api.register(payload);

  const verifyOtp = async (email, code) => {
    const res = await api.verifyOtp({ email, code });
    saveSession(res);
    return res.user;
  };

  const resendOtp = (email) => api.resendOtp(email);

  const login = async (payload) => {
    const res = await api.login(payload);
    saveSession(res);
    return res.user;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Token mungkin sudah tidak valid, tetap keluar dari sisi frontend
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, ready, register, verifyOtp, resendOtp, login, logout }}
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