import dana from '../assets/pay/dana.svg';
import gopay from '../assets/pay/gopay.svg';
import qris from '../assets/pay/qris.svg';
import seabank from '../assets/pay/seabank.svg';

export const QRIS = { id: 'qris', name: 'QRIS', logo: qris, hint: 'Semua bank dan e-wallet' };

// holder adalah nama pemilik akun. Kalau diisi, namanya tampil supaya pembeli bisa mencocokkan sebelum transfer.
// app.url harus alamat yang didaftarkan aplikasinya sendiri (lihat /.well-known/apple-app-site-association di domainnya).
const TRANSFERS = [
  {
    id: 'gopay',
    name: 'GoPay',
    logo: gopay,
    hint: 'Transfer GoPay',
    numberLabel: 'Nomor GoPay',
    number: '089529026711',
    holder: '',
    menu: 'pilih menu transfer',
    app: { androidPackage: 'com.gojek.gopay', url: 'https://gopay.co.id/app/home' },
  },
  {
    id: 'dana',
    name: 'DANA',
    logo: dana,
    hint: 'Transfer DANA',
    numberLabel: 'Nomor DANA',
    number: '089529026711',
    holder: '',
    menu: 'pilih menu kirim uang',
    app: { androidPackage: 'id.dana', url: 'https://link.dana.id/' },
  },
  {
    id: 'seabank',
    name: 'SeaBank',
    logo: seabank,
    hint: 'Transfer bank',
    numberLabel: 'Nomor rekening SeaBank',
    number: '901991219027',
    holder: '',
    menu: 'pilih menu transfer',
    note: 'Dari bank lain juga bisa, pilih SeaBank sebagai bank tujuan.',
    app: { androidPackage: 'id.co.bankbkemobile.digitalbank', url: 'https://app.seabank.co.id/app/home' },
  },
];

export const PAYMENT_METHODS = [QRIS, ...TRANSFERS];
