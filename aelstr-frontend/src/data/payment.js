import dana from '../assets/pay/dana.svg';
import gopay from '../assets/pay/gopay.svg';
import qris from '../assets/pay/qris.svg';
import seabank from '../assets/pay/seabank.svg';

export const QRIS = { id: 'qris', name: 'QRIS', logo: qris };

// holder adalah nama pemilik akun. Kalau diisi, namanya tampil supaya pembeli bisa mencocokkan sebelum transfer.
export const TRANSFERS = [
  {
    id: 'gopay',
    name: 'GoPay',
    logo: gopay,
    numberLabel: 'Nomor GoPay',
    number: '089529026711',
    holder: '',
    howTo: 'Buka aplikasi GoPay, pilih menu transfer, lalu tempel nomornya.',
  },
  {
    id: 'dana',
    name: 'DANA',
    logo: dana,
    numberLabel: 'Nomor DANA',
    number: '089529026711',
    holder: '',
    howTo: 'Buka aplikasi DANA, pilih menu kirim uang, lalu tempel nomornya.',
  },
  {
    id: 'seabank',
    name: 'SeaBank',
    logo: seabank,
    numberLabel: 'Nomor rekening SeaBank',
    number: '901991219027',
    holder: '',
    howTo: 'Transfer dari SeaBank atau bank lain, pilih SeaBank sebagai bank tujuan, lalu tempel nomornya.',
  },
];

export const PAYMENT_METHODS = [QRIS, ...TRANSFERS];
