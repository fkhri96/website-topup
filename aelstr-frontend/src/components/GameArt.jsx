import { GAME_IMAGES, POSTER_IMAGES } from '../data/gameImages.js';

export default function GameArt({ game, poster = false }) {
  const src = (poster && POSTER_IMAGES[game.slug]) || GAME_IMAGES[game.slug];

  return (
    <span className={src ? 'game-art' : 'game-art monogram'} style={{ '--game': game.color }} aria-hidden="true">
      {src ? <img src={src} alt="" width="500" height="500" /> : <span>{game.initials}</span>}
    </span>
  );
}
