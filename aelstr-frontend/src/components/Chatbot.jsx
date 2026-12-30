import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { waLink } from '../data/contact.js';
import mark from '../assets/logo/mark.webp';

const WA_LINK = waLink();

const QUICK = ['Cara top up', 'Harga', 'Pembayaran', 'Cek transaksi', 'Promo', 'Hubungi CS'];

// Aturan dicek berurutan, yang pertama cocok akan dipakai
const RULES = [
  // Paling atas, supaya "sudah bayar tapi belum masuk" tidak dijawab dengan cara bayar
  {
    keys: ['gagal', 'error', 'belum', 'lama', 'hilang', 'salah'],
    reply:
      'Simpan kode invoice (AEL-...) dan cek statusnya di Cek Transaksi. Kalau setelah beberapa saat pesananmu belum masuk, hubungi CS kami dengan menyertakan kode invoice.',
    link: '/transaksi',
    linkLabel: 'Cek Transaksi',
    wa: true,
  },
  {
    keys: ['makasih', 'terima', 'thanks', 'thx'],
    reply: 'Sama-sama! Kalau ada pertanyaan lain, tinggal tanya saja.',
  },
  {
    keys: ['transaksi', 'status', 'invoice', 'cek', 'pesanan'],
    reply: 'Kamu bisa cek status pesanan dengan memasukkan kode invoice (AEL-...) di halaman Cek Transaksi. Kalau kamu memesan saat login, pesanannya langsung tampil di sana.',
    link: '/transaksi',
    linkLabel: 'Buka Cek Transaksi',
  },
  {
    keys: ['promo', 'diskon', 'gratis'],
    reply: 'Promo yang sedang berjalan ada di halaman Promo. Kalau kosong, berarti harga di katalog sudah harga akhir.',
    link: '/promo',
    linkLabel: 'Lihat Promo',
  },
  {
    keys: ['bayar', 'pembayaran', 'qris', 'gopay', 'dana', 'seabank', 'shopeepay', 'ewallet', 'transfer'],
    reply:
      'Bisa lewat QRIS dari aplikasi bank atau e-wallet apa saja, atau transfer ke GoPay, DANA, dan SeaBank. Pilih cara bayarnya di halaman game. Di HP, aplikasi GoPay, DANA, atau SeaBank bisa langsung dibuka dari layar pembayaran. Bayar sesuai total sampai angka terakhir, lalu statusnya berubah sendiri. Tidak perlu kirim bukti bayar.',
  },
  {
    keys: ['userid', 'id', 'zone', 'server', 'region', 'akun'],
    reply:
      'User ID biasanya ada di profil game kamu. Untuk Mobile Legends, Zone ID adalah angka di dalam kurung setelah User ID. Kalau ada pilihan server, pilih server tempat akunmu berada.',
  },
  {
    keys: ['cs', 'kontak', 'admin', 'wa', 'whatsapp', 'hubungi', 'instagram', 'ig', 'bantuan'],
    reply: 'Tim CS kami siap membantu lewat WhatsApp.',
    wa: true,
  },
  {
    keys: ['voucher', 'kode', 'gift'],
    reply:
      'Voucher ada di tab Voucher pada halaman Topup. Isi nomor WhatsApp yang aktif, karena kode voucher dikirim ke nomor itu.',
    link: '/',
    linkLabel: 'Buka katalog',
  },
  {
    keys: ['harga', 'berapa', 'murah', 'price'],
    reply:
      'Harga setiap nominal tertera di halaman game, pada kartu pilihan nominal. Pilih game dulu dari katalog.',
  },
  {
    keys: ['cara', 'beli', 'order', 'pesan', 'topup', 'top', 'up', 'tutorial'],
    reply:
      'Caranya mudah:\n1. Pilih game di katalog.\n2. Isi data akun yang diminta.\n3. Pilih nominal.\n4. Pilih pembayaran, lalu klik "Bayar sekarang".\n5. Bayar sesuai totalnya. Statusnya berubah sendiri setelah pembayaranmu masuk.',
  },
  // Paling bawah, supaya "pagi, harga berapa?" dijawab soal harganya
  {
    keys: ['halo', 'hai', 'hi', 'hello', 'pagi', 'siang', 'sore', 'malam'],
    reply: 'Halo! Aku asisten AelSTR. Mau tanya apa hari ini?',
  },
];

const FALLBACK = {
  reply:
    'Maaf, aku belum mengerti pertanyaannya. Coba pilih salah satu pilihan di bawah, atau hubungi CS kami lewat WhatsApp.',
  wa: true,
};

function findAnswer(text) {
  const tokens = text.toLowerCase().split(/[^a-z0-9]+/);
  return RULES.find((rule) => rule.keys.some((k) => tokens.includes(k))) ?? FALLBACK;
}

export default function Chatbot() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Halo, selamat datang di AelSTR! Ada yang bisa aku bantu?' },
  ]);
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  const send = (raw) => {
    const text = raw.trim();
    if (!text) return;

    setMessages((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTyping(true);

    const answer = findAnswer(text);
    // Jeda singkat supaya terasa seperti sedang mengetik
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { from: 'bot', ...answer }]);
    }, 500 + Math.min(text.length * 20, 700));
  };

  return (
    <>
      {!open && (
        <button className="bot-launcher" onClick={() => setOpen(true)} aria-label="Buka chat AelSTR">
          <img src={mark} alt="" width="60" height="60" />
        </button>
      )}

      {open && (
        <section
          className="bot-panel"
          role="dialog"
          aria-label="Chat AelSTR"
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          <header className="bot-head">
            <img src={mark} alt="" className="bot-avatar" width="40" height="40" />
            <div className="bot-title">
              <strong>AelSTR Bot</strong>
              <small><span className="online-dot" /> Online</small>
            </div>
            <button className="bot-close" onClick={() => setOpen(false)} aria-label="Tutup chat">
              ×
            </button>
          </header>

          <div className="bot-body" ref={listRef}>
            {messages.map((m, i) => (
              <Bubble key={i} m={m} onNavigate={navigate} />
            ))}
            {typing && (
              <div className="bubble bot typing" aria-label="Bot sedang mengetik">
                <span /><span /><span />
              </div>
            )}
          </div>

          <div className="bot-quick">
            {QUICK.map((q) => (
              <button key={q} onClick={() => send(q)} disabled={typing}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="bot-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              type="text"
              placeholder="Tulis pertanyaan..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={200}
            />
            <button type="submit" disabled={!input.trim() || typing} aria-label="Kirim">
              ➤
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ m, onNavigate }) {
  if (m.from === 'user') {
    return <div className="bubble user">{m.text}</div>;
  }

  return (
    <div className="bubble bot">
      <p>{m.reply ?? m.text}</p>

      {m.link && (
        <button className="bubble-action" onClick={() => onNavigate(m.link)}>
          {m.linkLabel}
        </button>
      )}

      {m.wa && (
        <a className="bubble-action" href={WA_LINK} target="_blank" rel="noopener noreferrer">
          Chat CS WhatsApp
        </a>
      )}
    </div>
  );
}