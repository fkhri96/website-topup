import { GAME_IMAGES } from '../data/gameImages.js';

export default function GameArt({ game, className = '' }) {
  const src = GAME_IMAGES[game.slug];

  if (!src) {
    return (
      <span className={`tile-art monogram ${className}`} style={{ '--game': game.color }} aria-hidden="true">
        <span>{game.initials}</span>
      </span>
    );
  }

  return (
    <span className={`tile-art has-image ${className}`} style={{ background: game.color }}>
      <img src={src} alt="" width="400" height="500" loading="lazy" />
    </span>
  );
}
