# Setup Supabase untuk AelSTR

Semua perintah dijalankan dari folder utama proyek (`topupgame-web`).

## 1. Buat project

Buat project baru di <https://supabase.com/dashboard>, misalnya dengan nama `aelstr`. Pilih region Singapore, lalu simpan password databasenya.

Jangan pakai project yang sudah dipakai aplikasi lain. `config push` mengubah alamat website, email OTP, dan aturan login untuk seluruh project, jadi login aplikasi itu bisa rusak.

## 2. Isi file pengaturan

Kedua file ini tidak ikut ke Git.

| Salin dari | Menjadi | Isi |
|---|---|---|
| `supabase/.env.example` | `supabase/.env` | Email pengirim OTP dan App Password Gmail |
| `aelstr-frontend/.env.example` | `aelstr-frontend/.env.local` | URL dan publishable key Supabase |

URL dan publishable key ada di dashboard Supabase, bagian Settings > API Keys.

## 3. Kirim ke Supabase

```powershell
npx supabase login
```

Pilih project AelSTR, bukan project aplikasi lain:

```powershell
npx supabase link
```

Tabel dan data game:

```powershell
npx supabase db push --remote --include-seed
```

Pengaturan login dan email OTP. Perubahannya ditampilkan dulu sebelum kamu setujui:

```powershell
npx supabase config push
```

## 4. Coba

```powershell
npm run dev --prefix aelstr-frontend
```

Daftar dengan email sungguhan, masukkan OTP, lalu beli satu produk. Layar pembayaran dengan nominal yang sesuai harus muncul, lengkap dengan pilihan QRIS, GoPay, DANA, dan SeaBank.

## Memproses pesanan

Akun milik sendiri tidak memberi tahu website saat uang masuk, jadi status pesanan diubah manual.

1. Pembeli membayar, lalu mengirim bukti dan kode invoice lewat WhatsApp.
2. Pesan WhatsApp-nya menyebut cara bayar yang dipakai. Cek di aplikasi itu (QRIS masuk ke DANA) apakah uangnya benar-benar masuk dan nominalnya sama. Jangan hanya melihat gambar bukti bayar, karena gambar bisa dipalsukan.
3. Buka dashboard Supabase > Table Editor > `orders`, cari kode invoicenya, lalu ubah `status`:

| Status | Arti |
|---|---|
| `pending` | Menunggu pembayaran |
| `paid` | Uang sudah masuk, top up belum dikirim |
| `success` | Top up sudah dikirim |
| `failed` | Dibatalkan |

Pembeli bisa melihat status terbaru di halaman Cek Transaksi.

## Mengubah harga, produk, atau pembayaran

- Harga dan nominal: Table Editor > `products`. Untuk berhenti menjual nominal, ubah `is_active` menjadi `false`.
- Data akun yang diminta tiap game: Table Editor > `games`, kolom `input_fields`.
- Gambar game: simpan di `aelstr-frontend/src/assets/games` dengan nama slug game, misalnya `honor-of-kings.jpg`. Game tanpa gambar memakai inisial.
- QRIS: ganti `STATIC_QRIS` di `aelstr-frontend/src/lib/qris.js` dengan isi QRIS yang baru.
- Nomor GoPay, DANA, dan SeaBank: `aelstr-frontend/src/data/payment.js`. Isi `holder` dengan nama pemilik akun supaya pembeli bisa mencocokkannya sebelum transfer.

Harga di `seed.sql` diambil 30 Desember 2026, yaitu harga acuan ditambah Rp1.000, dan tidak ikut berubah sendiri. Cek harga modal secara berkala supaya tidak rugi.

`db push --include-seed` hanya mengisi data pada database baru. Kalau `seed.sql` diubah setelah itu, jalankan langsung filenya:

```
npx supabase db query --remote -f supabase/seed.sql
```

Perintah ini mengembalikan semua harga ke isi `seed.sql`, termasuk yang sudah diubah lewat dashboard.

## Sebelum online

- Ganti `site_url` di `config.jsonc` dengan alamat website, lalu ulangi `config push`.
- Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` di pengaturan hosting frontend.
- Arahkan semua alamat di hosting frontend ke `index.html`, supaya halaman seperti `/transaksi` tidak 404 saat dibuka langsung.
