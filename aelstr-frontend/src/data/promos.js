// Atur promo di sini. Tambah, ubah, atau hapus item sesuai kebutuhan.
// - code: kode yang bisa disalin pelanggan. Kosongkan ('') kalau promo otomatis.
// - until: teks bebas, misalnya '31 Desember 2026'. Kosongkan kalau tidak ada batas.
// - tone: warna tag, pilihan: 'red', 'navy', 'gold'.

export const PROMOS = [
  {
    id: 'promo-1',
    title: 'Diskon Weekly Diamond Pass',
    desc: 'Potongan harga untuk Weekly Diamond Pass Mobile Legends setiap hari.',
    tag: 'Harian',
    tone: 'red',
    code: 'WDPMURAH',
    until: 'wdp',
  },
  {
    id: 'promo-2',
    title: 'Bonus diamond Free Fire',
    desc: 'Pembelian 355 Diamonds mendapat tambahan bonus 35 diamond.',
    tag: 'Terbatas',
    tone: 'gold',
    code: 'ff',
    until: '31 Desember 2026',
  },
  {
    id: 'promo-3',
    title: 'Gift voucher untuk teman',
    desc: 'Kirim top up sebagai hadiah ke teman. Fitur ini sedang kami siapkan.',
    tag: 'Segera hadir',
    tone: 'navy',
    code: '',
    until: '',
  },
];