export const ORDER_STATUS = {
  pending: {
    text: 'Menunggu pembayaran',
    tone: 'wait',
    meaning: 'Pembayaranmu belum kami terima. Kamu masih bisa membayar dari halaman ini.',
  },
  paid: {
    text: 'Sudah dibayar',
    tone: 'info',
    meaning: 'Pembayaran sudah kami terima dan pesananmu sedang diproses.',
  },
  success: {
    text: 'Berhasil',
    tone: 'ok',
    meaning: 'Item sudah masuk ke akunmu, atau kode voucher sudah dikirim.',
  },
  failed: {
    text: 'Gagal',
    tone: 'bad',
    meaning: 'Pesanan tidak bisa diproses. Hubungi CS dan sertakan kode invoice.',
  },
};

export const statusOf = (order) => ORDER_STATUS[order.status] ?? { text: order.status, tone: 'info', meaning: '' };

// Lewat batas ini total pesanan bisa dipakai pesanan lain, jadi tidak boleh dibayar lagi
export const isExpired = (order) => new Date(order.expires_at) < new Date();

/** Label untuk pembeli, yang membedakan pesanan belum dibayar dengan yang batas bayarnya sudah lewat. */
export const badgeOf = (order) =>
  order.status === 'pending' && isExpired(order) ? { text: 'Lewat batas bayar', tone: 'bad' } : statusOf(order);
