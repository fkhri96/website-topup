import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SLIDES = [
  {
    slug: 'mobile-legends',
    name: 'Mobile Legends',
    title: 'Top up Diamond Mobile Legends',
    text: 'Isi User ID dan Zone ID, lalu bayar lewat QRIS.',
    image: '/banners/mlbb.jpg',
    position: '50% 10%',
  },
  {
    slug: 'free-fire',
    name: 'Free Fire',
    title: 'Top up Diamond Free Fire',
    text: 'Cukup isi User ID, lalu bayar lewat QRIS.',
    image: '/banners/freefire.jpg',
    position: '70% 15%',
  },
  {
    slug: 'genshin-impact',
    name: 'Genshin',
    title: 'Top up Genesis Crystal Genshin',
    text: 'Isi User ID dan server, lalu bayar lewat QRIS.',
    image: '/banners/genshin.jpg',
    position: '50% 50%',
    melt: true,
  },
];

const PERKS = ['Tanpa wajib login', 'QRIS, e-wallet & bank', 'CS lewat WhatsApp'];

const wantsLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Banner() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !wantsLessMotion());
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!playing || held) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [playing, held]);

  const pick = (i) => {
    setIndex(i);
    setPlaying(false);
  };

  return (
    <section
      className="banner"
      aria-label="Game pilihan"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="banner-media" aria-hidden="true">
        {SLIDES.map((s, i) => (
          <img
            key={s.slug}
            src={s.image}
            alt=""
            width="1400"
            height="788"
            fetchPriority={i === 0 ? 'high' : 'low'}
            className={[i === index && 'active', s.melt && 'melt'].filter(Boolean).join(' ')}
            style={{ objectPosition: s.position }}
          />
        ))}
      </div>

      <div className="banner-body">
        <div className="banner-copies">
          {SLIDES.map((s, i) => (
            <div key={s.slug} className={i === index ? 'banner-copy active' : 'banner-copy'}>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <Link className="banner-cta" to={`/game/${s.slug}`}>
                Pilih nominal
              </Link>
            </div>
          ))}
        </div>

        <ul className="banner-perks">
          {PERKS.map((perk) => (
            <li key={perk}>{perk}</li>
          ))}
        </ul>

        <div className="banner-nav">
          {SLIDES.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              aria-current={i === index ? 'true' : undefined}
              onClick={() => pick(i)}
            >
              {s.name}
            </button>
          ))}
          <button
            type="button"
            className="banner-pause"
            aria-label={playing ? 'Hentikan pergantian banner' : 'Putar banner otomatis'}
            onClick={() => setPlaying((p) => !p)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 5l12 7-12 7z'} />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
