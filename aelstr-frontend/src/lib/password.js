/** Pesan kesalahan untuk password baru, atau string kosong kalau sudah benar. */
export function checkNewPassword(password, confirmation) {
  if (password.length < 8) return 'Password minimal 8 karakter.';
  if (password !== confirmation) return 'Password dan ulangannya belum sama.';
  return '';
}
