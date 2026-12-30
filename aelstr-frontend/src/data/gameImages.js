// Kunci hasilnya nama berkas tanpa ekstensi, yaitu slug game
const bySlug = (files) =>
  Object.fromEntries(
    Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url])
  );

// Gambar baru cukup ditaruh di src/assets/games dengan nama slug game, misalnya honor-of-kings.jpg
export const GAME_IMAGES = bySlug(
  import.meta.glob('../assets/games/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' })
);

// Potongan mendatar (10:7) untuk poster game populer. Tanpa berkas di sini, dipakai gambar biasa.
export const POSTER_IMAGES = bySlug(
  import.meta.glob('../assets/posters/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' })
);
