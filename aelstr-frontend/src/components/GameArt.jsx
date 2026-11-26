import { useState } from 'react';

const EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];

export default function GameArt({ game, className = '' }) {
  const [extIndex, setExtIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className={`tile-art ${className}`} style={{ background: game.color }}>
        {game.initials}
      </span>
    );
  }

  const src = `/games/${game.slug}.${EXTENSIONS[extIndex]}`;

  return (
    <span className={`tile-art has-image ${className}`} style={{ background: game.color }}>
      <img
        src={src}
        alt={game.name}
        loading="lazy"
        onError={() => {
          if (extIndex + 1 < EXTENSIONS.length) {
            setExtIndex(extIndex + 1);
          } else {
            setFailed(true);
          }
        }}
      />
    </span>
  );
}