import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import Banner from '../components/Banner.jsx';
import GameArt from '../components/GameArt.jsx';

const TABS = ['Semua', 'Game', 'Voucher'];
const PAGE_SIZE = 24;

export default function Home() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Semua');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const load = useCallback(() => {
    api.getGames()
      .then(setGames)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const handleReload = () => {
    setLoading(true);
    setError('');
    load();
  };

  const search = query.trim().toLowerCase();
  const browsing = !search && tab === 'Semua';

  const popular = useMemo(() => games.filter((g) => g.is_popular).slice(0, 4), [games]);

  // Game yang sudah tampil sebagai poster tidak diulang di daftar bawahnya
  const list = useMemo(() => {
    if (browsing) return games.filter((g) => !popular.includes(g));
    return games.filter(
      (g) => (tab === 'Semua' || g.category === tab) && g.name.toLowerCase().includes(search)
    );
  }, [games, popular, browsing, tab, search]);

  const handleTab = (next) => {
    setTab(next);
    setVisible(PAGE_SIZE);
  };

  const handleQuery = (next) => {
    setQuery(next);
    setVisible(PAGE_SIZE);
  };

  const handleShowAll = () => {
    handleTab('Semua');
    handleQuery('');
  };

  return (
    <div className="page">
      <h1 className="sr-only">Top up game di AelSTR</h1>
      <Banner />

      <div className="catalog-bar">
        <div className="tabs" role="group" aria-label="Kategori">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className="tab"
              aria-pressed={t === tab}
              onClick={() => handleTab(t)}
            >
              <span>{t}</span>
            </button>
          ))}
        </div>

        <label className="search">
          <span className="sr-only">Cari game atau voucher</span>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            type="search"
            placeholder="Cari game atau voucher"
            value={query}
            onChange={(e) => handleQuery(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <div className="alert catalog-error" role="alert">
          <p>Daftar game gagal dimuat. {error}</p>
          <button type="button" className="btn ghost" onClick={handleReload}>Muat ulang</button>
        </div>
      )}

      {loading && (
        <div aria-busy="true" aria-label="Memuat daftar game">
          <div className="roster skeleton" />
          <div className="game-grid skeleton-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="game-card skeleton" />
            ))}
          </div>
        </div>
      )}

      {!loading && browsing && popular.length > 0 && (
        <section>
          <h2 className="block-title">Game populer</h2>
          <div className="roster">
            <div className="roster-row">
              {popular.map((g) => (
                <Link key={g.slug} to={`/game/${g.slug}`} className="roster-card">
                  <GameArt game={g} poster />
                  <span className="roster-info">
                    <strong>{g.name}</strong>
                    <span>Mulai {rupiah(g.products[0].price)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {!loading && !error && (
        <section className="block">
          <h2 className={browsing ? 'block-title' : 'sr-only'}>
            {browsing ? 'Game dan voucher lainnya' : 'Hasil'}
          </h2>

          {list.length === 0 && (
            <div className="card catalog-empty">
              <p>
                {search
                  ? `"${query.trim()}" tidak ada di ${tab === 'Semua' ? 'katalog' : `kategori ${tab}`}.`
                  : 'Belum ada game di kategori ini.'}
              </p>
              <button type="button" className="btn ghost" onClick={handleShowAll}>
                Lihat semua game
              </button>
            </div>
          )}

          <div className="game-grid">
            {list.slice(0, visible).map((g, i) => (
              <GameCard key={g.slug} game={g} index={i % PAGE_SIZE} />
            ))}
          </div>

          {list.length > visible && (
            <button
              type="button"
              className="btn ghost more-btn"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
            >
              Tampilkan lebih banyak ({list.length - visible} lagi)
            </button>
          )}
        </section>
      )}

      <TrackOrder />
    </div>
  );
}

function GameCard({ game, index }) {
  return (
    <Link to={`/game/${game.slug}`} className="game-card" style={{ '--i': index }}>
      <GameArt game={game} />
      <span className="game-card-info">
        <strong>{game.name}</strong>
        <small>{game.publisher}</small>
        <span>Mulai {rupiah(game.products[0].price)}</span>
      </span>
    </Link>
  );
}

function TrackOrder() {
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Lewat state, bukan URL, supaya kode invoice tidak tersimpan di alamat halaman
    navigate('/transaksi', { state: { invoice: invoice.trim() } });
  };

  return (
    <section className="track">
      <div>
        <h2>Sudah pesan?</h2>
        <p>Cek statusnya atau buka lagi QR pembayaranmu dengan kode invoice.</p>
      </div>
      <form className="invoice-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Kode invoice</span>
          <input
            className="invoice-input"
            type="text"
            placeholder="AEL-XXXXXXXX"
            required
            value={invoice}
            onChange={(e) => setInvoice(e.target.value.toUpperCase())}
            autoComplete="off"
            spellCheck="false"
          />
        </label>
        <button type="submit" className="btn solid">Cek status</button>
      </form>
    </section>
  );
}
