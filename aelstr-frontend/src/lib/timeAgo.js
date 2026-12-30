const relative = new Intl.RelativeTimeFormat('id-ID');

/** "5 menit yang lalu" untuk 24 jam terakhir, selebihnya tanggal dan jam. */
export function timeAgo(value) {
  const date = new Date(value);
  const minutes = Math.floor((Date.now() - date) / 60000);

  if (minutes < 1) return 'baru saja';
  if (minutes < 60) return relative.format(-minutes, 'minute');
  if (minutes < 24 * 60) return relative.format(-Math.floor(minutes / 60), 'hour');
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
}
