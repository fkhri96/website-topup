import { useEffect, useState } from 'react';

const slides = [
  {
    title: 'Top up Diamond Mobile Legends',
    text: 'Pilih nominal, bayar lewat QRIS, diamond kami kirim.',
    tag: 'Event Resmi',
    image: '/banners/mlbb.jpg',
    fallback: 'linear-gradient(120deg, #1D2F7A 0%, #7A1B3D 100%)',
  },
  {
    title: 'Top up Diamond Free Fire',
    text: 'Pilih nominal, isi User ID, bayar, selesai.',
    tag: 'Terlaris',
    image: '/banners/freefire.jpg',
    fallback: 'linear-gradient(120deg, #7A1B1B 0%, #2A1E12 100%)',
  },
  {
    title: 'Top up Genesis Crystal Genshin',
    text: 'Isi ulang Genesis Crystal untuk petualanganmu di Teyvat.',
    tag: 'Baru',
    image: '/banners/genshin.jpg',
    fallback: 'linear-gradient(120deg, #13344A 0%, #1D2F7A 100%)',
  },
];

const PERKS = ['Tanpa wajib login', 'QRIS & e-wallet', 'CS lewat WhatsApp'];

export default function Banner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused]);

  const s = slides[index];

  const scrollToCatalog = () => {
    document.querySelector('.search-row')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      className="banner"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        key={`bg-${index}`}
        className="banner-bg"
        style={{ backgroundImage: `url('${s.image}'), ${s.fallback}` }}
      />
      <div className="banner-shade" />

      <div key={`copy-${index}`} className="banner-copy">
        <span className="chip">{s.tag}</span>
        <h1>{s.title}</h1>
        <p>{s.text}</p>

        <button className="banner-cta" onClick={scrollToCatalog}>
          Top up sekarang
          <span aria-hidden="true">→</span>
        </button>

        <ul className="banner-perks">
          {PERKS.map((perk) => (
            <li key={perk}>{perk}</li>
          ))}
        </ul>
      </div>

      <div className="banner-dots" role="tablist">
        {slides.map((_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === index}
            aria-label={`Slide ${i + 1}`}
            className={i === index ? 'dot active' : 'dot'}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}