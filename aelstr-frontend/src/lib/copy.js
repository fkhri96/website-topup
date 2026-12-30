/** Menyalin teks. Mengembalikan false kalau browser menolak. */
export async function copyText(text, host) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text, host);
  }
}

/** Menyalin sebelum pindah ke aplikasi lain, jadi harus selesai saat itu juga. */
export function copyNow(text, host) {
  if (!copyWithSelection(text, host)) navigator.clipboard?.writeText(text).catch(() => {});
}

// Clipboard API hanya ada di HTTPS. host harus di dalam dialog, karena isi di luar dialog tidak bisa dipilih.
function copyWithSelection(text, host) {
  const area = document.createElement('textarea');
  area.value = text;
  area.readOnly = true;
  area.className = 'sr-only';
  host.append(area);
  area.select();
  area.setSelectionRange(0, text.length);
  const copied = document.execCommand('copy');
  area.remove();
  return copied;
}
