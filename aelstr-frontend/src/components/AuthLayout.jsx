import { GAME_IMAGES } from '../data/gameImages.js';
import '../auth.css';

// position mengatur bagian gambar yang terlihat di potongan miring
const STRIPS = [
  { slug: 'free-fire', position: '45% 50%' },
  { slug: 'mobile-legends', position: '34% 50%' },
  { slug: 'honor-of-kings', position: '38% 50%' },
  { slug: 'magic-chess-go-go', position: '44% 50%' },
].filter(({ slug }) => GAME_IMAGES[slug]);

export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="auth-brand">
        <div className="auth-strips" aria-hidden="true">
          {STRIPS.map(({ slug, position }) => (
            <span key={slug}>
              <img src={GAME_IMAGES[slug]} alt="" width="500" height="500" style={{ objectPosition: position }} />
            </span>
          ))}
        </div>
        <div className="auth-brand-text">
          <img src="/logo.png" alt="AelSTR" width="1536" height="560" />
          <p>Top up game, bayar pakai QRIS.</p>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-box">{children}</div>
      </div>
    </div>
  );
}
