import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Chatbot from './components/Chatbot.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import GamePage from './pages/GamePage.jsx';
import CheckOrder from './pages/CheckOrder.jsx';
import Promo from './pages/Promo.jsx';
import Auth from './pages/Auth.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Verify from './pages/Verify.jsx';

// Dimuat terpisah karena hanya dibuka pemilik toko
const Admin = lazy(() => import('./pages/Admin.jsx'));

// Halaman akun memenuhi satu layar, tanpa footer dan chatbot
const ACCOUNT_PATHS = ['/masuk', '/daftar', '/verifikasi', '/lupa-password'];

export default function App() {
  const { pathname } = useLocation();
  const isAccountPage = ACCOUNT_PATHS.includes(pathname);
  const isPlain = isAccountPage || pathname === '/kelola';

  return (
    <div className="app">
      <Navbar showAccount={!isAccountPage} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game/:slug" element={<GamePage />} />
          <Route path="/transaksi" element={<CheckOrder />} />
          <Route path="/promo" element={<Promo />} />
          <Route path="/masuk" element={<Auth mode="login" />} />
          <Route path="/daftar" element={<Auth mode="register" />} />
          <Route path="/verifikasi" element={<Verify />} />
          <Route path="/lupa-password" element={<ResetPassword />} />
          <Route path="/kelola" element={<Suspense fallback={null}><Admin /></Suspense>} />
        </Routes>
      </main>
      {!isPlain && <Footer />}
      {!isPlain && <Chatbot />}
    </div>
  );
}
