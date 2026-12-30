# AelSTR

Website top up game dengan pembayaran langsung ke akun sendiri: QRIS, GoPay, DANA, dan SeaBank.

## Susunan folder

| Folder | Isi |
|---|---|
| `aelstr-frontend/` | Website (React dan Vite) |
| `aelstr-frontend/src/pages/` | Halaman: beranda, game, cek transaksi, promo, login, reset password, kelola pesanan |
| `aelstr-frontend/src/components/` | Bagian yang dipakai di halaman, misalnya banner dan layar pembayaran |
| `aelstr-frontend/src/data/` | Kontak dan daftar promo |
| `aelstr-frontend/src/lib/` | Koneksi Supabase dan pembuat QRIS |
| `aelstr-frontend/src/assets/games/` | Gambar game, dinamai sesuai slug game |
| `aelstr-frontend/public/` | Logo dan gambar banner |
| `supabase/` | Database, harga, dan pengaturan login |

## Menjalankan di komputer

Butuh Node.js. Salin `aelstr-frontend/.env.example` menjadi `aelstr-frontend/.env.local` dan isi dulu, lalu:

```powershell
npm install --prefix aelstr-frontend
```

```powershell
npm run dev --prefix aelstr-frontend
```

Website terbuka di <http://localhost:5173>.

## Database dan pesanan

Cara menyiapkan Supabase, mengubah harga, dan memproses pesanan ada di [supabase/README.md](supabase/README.md).
