// Gambar baru cukup ditaruh di src/assets/games dengan nama slug game, misalnya honor-of-kings.jpg
const files = import.meta.glob('../assets/games/*.{png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const GAME_IMAGES = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url])
);
