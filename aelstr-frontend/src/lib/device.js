const isAndroid = () => /Android/.test(navigator.userAgent);

// iPad terbaca sebagai Mac, bedanya iPad punya layar sentuh
export const isAppleTouch = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

/** Tautan yang membuka aplikasi di HP. Di komputer hasilnya null, karena aplikasinya tidak ada di sana. */
export function appLink({ androidPackage, url }) {
  if (isAppleTouch()) return url;
  if (!isAndroid()) return null;

  // Kalau aplikasinya belum terpasang, Android membuka halamannya di Play Store
  const store = encodeURIComponent(`https://play.google.com/store/apps/details?id=${androidPackage}`);
  const target = url.replace('https://', '');
  return `intent://${target}#Intent;scheme=https;package=${androidPackage};S.browser_fallback_url=${store};end`;
}
