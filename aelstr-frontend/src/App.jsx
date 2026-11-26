import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Chatbot from './components/Chatbot.jsx';
import Home from './pages/Home.jsx';
import GamePage from './pages/GamePage.jsx';
import CheckOrder from './pages/CheckOrder.jsx';
import Promo from './pages/Promo.jsx';
import Auth from './pages/Auth.jsx';
import Verify from './pages/Verify.jsx';

// Halaman yang tidak menampilkan chatbot
const HIDE_BOT_PATHS = ['/masuk', '/daftar', '/verifikasi'];

export default function App() {
  const { pathname } = useLocation();
  const showBot = !HIDE_BOT_PATHS.includes(pathname);

  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game/:slug" element={<GamePage />} />
          <Route path="/transaksi" element={<CheckOrder />} />
          <Route path="/promo" element={<Promo />} />
          <Route path="/masuk" element={<Auth mode="login" />} />
          <Route path="/daftar" element={<Auth mode="register" />} />
          <Route path="/verifikasi" element={<Verify />} />
        </Routes>
      </main>
      {showBot && <Chatbot />}
    </div>
  );
}