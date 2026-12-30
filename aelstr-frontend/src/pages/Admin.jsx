import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import AdminOrder from '../components/AdminOrder.jsx';
import PaymentNotices from '../components/PaymentNotices.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { toastSuccess, confirmBox } from '../lib/alert.js';
import { timeAgo } from '../lib/timeAgo.js';
import '../admin.css';

const REFRESH_MS = 15000;
const PAGE_LIMIT = 50;

const TABS = [
  { status: 'paid', text: 'Perlu dikirim', empty: 'Belum ada yang perlu dikirim. Pesanan muncul di sini begitu pembayarannya terdeteksi.' },
  { status: 'pending', text: 'Belum dibayar', empty: 'Tidak ada pesanan yang menunggu pembayaran.' },
  { status: 'success', text: 'Selesai', empty: 'Belum ada pesanan yang selesai.' },
  { status: 'failed', text: 'Batal', empty: 'Tidak ada pesanan yang dibatalkan.' },
];

export default function Admin() {
  const { user, ready } = useAuth();

  if (!ready) return null;
  if (!user) return <Navigate to="/masuk" replace state={{ from: '/kelola' }} />;
  return <OrderDesk />;
}

function OrderDesk() {
  const headingRef = useRef(null);
  const [tab, setTab] = useState('paid');
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  // Terpisah dari error, supaya tidak terhapus saat daftar berhasil dimuat ulang
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState('');
  const [reload, setReload] = useState(0);

  const search = query.trim();
  const view = search ? `cari:${search}` : tab;
  const orders = data?.view === view ? data.orders : null;
  const waiting = data?.summary.paid ?? 0;

  useEffect(() => {
    let active = true;
    let timer;

    const refresh = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      try {
        const [nextOrders, summary] = await Promise.all([
          api.getAdminOrders(tab, search),
          api.getAdminSummary(),
        ]);
        if (!active) return;
        setData({ view, orders: nextOrders, summary });
        setError(null);
      } catch (e) {
        if (!active) return;
        setError(e);
      }
      clearTimeout(timer);
      timer = setTimeout(refresh, REFRESH_MS);
    };

    // Menunggu ketikan selesai sebelum mencari
    timer = setTimeout(refresh, search ? 300 : 0);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [tab, search, view, reload]);

  // Jumlahnya ikut terlihat di tab browser saat kamu membuka halaman lain
  useEffect(() => {
    const title = document.title;
    document.title = `${waiting ? `(${waiting}) ` : ''}Kelola pesanan - AelSTR`;
    return () => { document.title = title; };
  }, [waiting]);

  const changeStatus = async (order, action) => {
    if (action.confirm && !(await confirmBox(action.confirm))) return;

    setActionError('');
    setBusy(order.invoice_code);
    try {
      await api.setOrderStatus(order.invoice_code, order.status, action.to);
      setData((d) => d && { ...d, orders: d.orders.filter((o) => o.invoice_code !== order.invoice_code) });
      toastSuccess(order.invoice_code, action.done);
      // Tombol yang baru ditekan ikut hilang bersama kartunya
      headingRef.current?.focus();
    } catch (e) {
      setActionError(e.message);
    } finally {
      setBusy('');
      setReload((n) => n + 1);
    }
  };

  if (error?.isDenied) {
    return (
      <div className="page">
        <header className="page-head">
          <h1>Kelola pesanan</h1>
          <p>Halaman ini khusus pemilik toko, dan akunmu belum terdaftar sebagai admin.</p>
        </header>
        <Link to="/transaksi" className="btn solid">Cek pesanan saya</Link>
      </div>
    );
  }

  const current = TABS.find(({ status }) => status === tab);
  const phoneAt = data?.summary.phone_at;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Kelola pesanan</h1>
        {data && (
          <p>{phoneAt ? `HP terakhir melapor ${timeAgo(phoneAt)}.` : 'HP pendeteksi pembayaran belum pernah melapor.'}</p>
        )}
      </header>

      <div className="admin-bar">
        <div className="tabs" role="group" aria-label="Status pesanan">
          {TABS.map(({ status, text }) => (
            <button
              key={status}
              type="button"
              className="tab"
              aria-pressed={!search && tab === status}
              onClick={() => { setTab(status); setQuery(''); setActionError(''); }}
            >
              {text}{status === 'paid' && waiting > 0 && ` (${waiting})`}
            </button>
          ))}
        </div>

        <label className="field admin-search">
          <span>Cari pesanan</span>
          <input
            type="search"
            placeholder="Invoice, User ID, atau total"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={50}
            autoComplete="off"
            spellCheck="false"
          />
        </label>
      </div>

      {error && <p className="alert" role="alert">{error.message}</p>}
      {actionError && <p className="alert" role="alert">{actionError}</p>}

      <h2 ref={headingRef} tabIndex={-1} className={search ? 'block-title admin-heading' : 'sr-only'}>
        {search ? `Hasil untuk "${search}"` : current.text}
      </h2>

      {!orders && !error && (
        <div className="admin-list" role="status">
          <span className="sr-only">Memuat pesanan</span>
          <div className="card skeleton admin-skeleton" />
          <div className="card skeleton admin-skeleton" />
        </div>
      )}

      {orders?.length === 0 && (
        <p className="card admin-empty">
          {search ? 'Tidak ada pesanan yang cocok. Coba kode invoice, User ID, atau total yang persis.' : current.empty}
        </p>
      )}

      {orders?.length > 0 && (
        <ul className="admin-list">
          {orders.map((order) => (
            <AdminOrder
              key={order.invoice_code}
              order={order}
              showStatus={Boolean(search)}
              busy={busy === order.invoice_code}
              onAction={(action) => changeStatus(order, action)}
            />
          ))}
        </ul>
      )}

      {orders?.length === PAGE_LIMIT && (
        <p className="muted">Hanya {PAGE_LIMIT} pesanan yang ditampilkan. Pakai pencarian untuk menemukan yang lain.</p>
      )}

      {data?.summary.notices.length > 0 && <PaymentNotices notices={data.summary.notices} />}
    </div>
  );
}
