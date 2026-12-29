// Gambar baru cukup ditaruh di src/assets/games dengan nama slug game, misalnya honor-of-kings.jpg
const files = import.meta.glob('../assets/games/*.{png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const IMAGES = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url])
);

export default function GameArt({ game, className = '' }) {
  const src = IMAGES[game.slug];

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
