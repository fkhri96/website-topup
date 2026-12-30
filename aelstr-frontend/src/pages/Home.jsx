import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import Banner from '../components/Banner.jsx';
import GameArt from '../components/GameArt.jsx';
import Reveal from '../components/Reveal.jsx';

const TABS = ['Semua', 'Game', 'Voucher'];
const PAGE_SIZE = 24;

export default function Home() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Semua');
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    api.getGames()
      .then(setGames)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const matchTab = tab === 'Semua' || g.category === tab;
      const matchQuery = g.name.toLowerCase().includes(query.toLowerCase());
      return matchTab && matchQuery;
    });
  }, [games, tab, query]);

  const popular = games.filter((g) => g.is_popular).slice(0, 4);

  return (
    <div className="page">
      <h1 className="sr-only">Top up game di AelSTR</h1>
      <Banner />

      <Reveal>
        <div className="search-row">
          <label className="search">
            <span className="sr-only">Cari game</span>
            <input
              type="search"
              placeholder="Cari game atau voucher"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
            />
          </label>
        </div>
      </Reveal>

      {popular.length > 0 && !query && tab === 'Semua' && (
        <Reveal>
          <section className="block">
            <h2 className="block-title">Game populer</h2>
            <div className="popular-row">
              {popular.map((g, i) => (
                <GameTile key={g.slug} game={g} index={i} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <Reveal>
        <section className="block">
          <nav className="tabs" aria-label="Kategori game">
            {TABS.map((t) => (
              <button
                key={t}
                className={t === tab ? 'tab active' : 'tab'}
                onClick={() => {
                  setTab(t);
                  setVisible(PAGE_SIZE);
                }}
              >
                {t}
              </button>
            ))}
          </nav>

          {error && <p className="alert">{error}</p>}

          {loading && (
            <div className="game-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-tile" />
              ))}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <p className="muted">
              {query ? `Game "${query}" belum tersedia.` : 'Belum ada game di kategori ini.'}
            </p>
          )}

          {!loading && (
            <div className="game-grid">
              {filtered.slice(0, visible).map((g, i) => (
                <GameTile key={g.slug} game={g} index={i % PAGE_SIZE} />
              ))}
            </div>
          )}

          {filtered.length > visible && (
            <button
              type="button"
              className="btn ghost more-btn"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
            >
              Tampilkan lebih banyak ({filtered.length - visible} lagi)
            </button>
          )}
        </section>
      </Reveal>
    </div>
  );
}

function GameTile({ game, index = 0 }) {
  const startFrom = game.products?.[0]?.price;

  return (
    <Link
      to={`/game/${game.slug}`}
      className="game-tile"
      style={{ '--i': index }}
    >
      <GameArt game={game} />
      <span className="tile-info">
        <strong>{game.name}</strong>
        <small>{game.publisher}</small>
        {startFrom && <em>Mulai {rupiah(startFrom)}</em>}
      </span>
    </Link>
  );
}