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

Pengaturan login, email OTP, dan email reset password. Perubahannya ditampilkan dulu sebelum kamu setujui:

```powershell
npx supabase config push
```

## 4. Coba

```powershell
npm run dev --prefix aelstr-frontend
```

Daftar dengan email sungguhan, masukkan OTP, lalu beli satu produk. Layar pembayaran dengan nominal yang sesuai harus muncul, lengkap dengan pilihan QRIS, GoPay, DANA, dan SeaBank.

Keluar dari akun, lalu coba **Lupa password?** di halaman masuk. Emailnya harus berisi kode 6 digit. Kalau isinya tautan, `config push` belum dijalankan.

## Memproses pesanan

Setiap pesanan punya total yang berbeda karena ditambah kode unik Rp1 sampai Rp200, jadi pembeli tidak perlu mengirim bukti bayar. Setelah [deteksi bayar otomatis](#deteksi-bayar-otomatis) dipasang, status berubah menjadi `paid` sendiri.

Pesanan diurus di halaman `/kelola` di website, bisa dari HP:

| Tab | Yang dilakukan |
|---|---|
| Perlu dikirim | Salin User ID, kirim top up, lalu tekan **Sudah dikirim** |
| Belum dibayar | Kalau pembayaran tidak terdeteksi, cocokkan totalnya dengan uang yang masuk di DANA, GoPay, atau SeaBank (QRIS masuk ke DANA), lalu tekan **Tandai dibayar** |
| Selesai, Batal | Kembalikan pesanan kalau salah tekan |

Daftarnya diperbarui sendiri setiap 15 detik. Uang yang masuk tapi tidak cocok dengan pesanan mana pun muncul di bagian bawah halaman.

### Menjadikan akunmu admin

Cukup sekali. Daftar dulu di website dan verifikasi emailnya, lalu jalankan ini di Supabase > SQL Editor dengan email akunmu:

```sql
select public.add_admin('email-kamu@gmail.com');
```

Muat ulang website, lalu menu **Kelola** muncul. Admin bisa menandai pesanan lunas, jadi pakai password yang kuat dan jangan dibagikan. Untuk mencabutnya, hapus barisnya di Table Editor > `admins`.

### Arti status

| Status | Arti |
|---|---|
| `pending` | Menunggu pembayaran |
| `paid` | Uang sudah masuk, top up belum dikirim |
| `success` | Top up sudah dikirim |
| `failed` | Dibatalkan |

Pembeli bisa melihat status terbaru di halaman Cek Transaksi.

## Deteksi bayar otomatis

Pengganti payment gateway tanpa biaya: HP Android yang menerima notifikasi DANA, GoPay, dan SeaBank meneruskannya ke Supabase. Supabase mencari pesanan dengan total yang persis sama, lalu menandainya lunas. HP itu harus menyala dan terhubung ke internet. iPhone tidak bisa dipakai karena aplikasi lain tidak boleh membaca notifikasi.

1. Kirim perubahan database:

   ```powershell
   npx supabase db push --remote
   ```

2. Buat API key. Di dashboard Supabase buka SQL Editor, jalankan perintah ini, lalu salin hasilnya (diawali `aelstr_`). Kuncinya hanya terlihat sekali. Kalau hilang atau bocor, jalankan lagi dan kunci lama langsung mati. Jangan taruh kunci ini di kode website, karena siapa pun yang memegangnya bisa menandai pesanan lunas.

   ```sql
   select public.create_payment_key();
   ```

3. Pasang [MacroDroid](https://play.google.com/store/apps/details?id=com.arlosoft.macrodroid) di HP. Versi gratisnya cukup. Di Setelan HP, cari **Akses notifikasi** dan nyalakan MacroDroid. Ini berbeda dengan izin menampilkan notifikasi, dan tanpanya trigger tidak pernah jalan. Matikan juga penghemat baterai untuk aplikasi itu. Di Xiaomi, nyalakan **Mulai otomatis**.
4. Buat satu macro:

   | Bagian | Isi |
   |---|---|
   | Trigger | Notification > Notification Received, pilih hanya DANA, GoPay, dan SeaBank, teks apa saja |
   | Action 1 | HTTP Request, metode `POST` |
   | URL | `https://REF-PROJECT.supabase.co/rest/v1/rpc/receive_payment` |
   | Header | `apikey` berisi publishable key Supabase |
   | Header | `x-payment-key` berisi API key dari langkah 2. Jangan tambah header `Accept`, karena `text/plain` ditolak Supabase |
   | Content Body | Tipe `text/plain`, isi teksnya di bawah |
   | Response | Simpan ke variabel teks baru `hasil`, dan aktifkan "Block next action until complete" |
   | Action 2 | Display Notification. Untuk isinya, tekan tombol `...` lalu pilih variabel `hasil` |

   Isi Content Body, tiga baris:

   ```
   {not_app_package}
   {not_title}
   {notification}
   ```

5. Tekan **⋮** > **Uji tindakan** (Test actions). Balasan yang muncul:

   | Balasan | Arti |
   |---|---|
   | `Diabaikan: ...` | Sudah tersambung |
   | `Kunci salah` | Nama header bukan `x-payment-key`, atau API key-nya bukan yang terbaru |
   | `Invalid API key` | `apikey` salah |
   | `None of these media types` | Header `Accept` belum dihapus |
   | `Empty or invalid json` atau `Could not find the function` | Metode belum `POST`, atau tipe Content Body belum `text/plain` |

6. Coba dengan pesanan paling murah dan bayar sungguhan dari akun lain. HP toko harus menampilkan "LUNAS AEL-..." beserta User ID pembeli. Ulangi untuk DANA, GoPay, SeaBank, dan QRIS.

Semua notifikasi yang diterima tercatat 30 hari di Table Editor > `payment_notices`. Kolom `result`-nya:

| Result | Arti |
|---|---|
| `paid` | Cocok, pesanan sudah ditandai lunas |
| `duplicate` | Pesanannya sudah lunas sebelumnya. Cek apakah pembeli membayar dua kali |
| `unmatched` | Uang masuk, tapi totalnya tidak cocok dengan pesanan mana pun |
| `unreadable` | Bukan uang masuk, atau nominalnya meragukan |

Kalau uang sungguhan tercatat `unreadable`, berarti kalimat notifikasi aplikasinya belum dikenali. Sesuaikan polanya di fungsi `receive_payment`.

Pesanan harus dibayar dalam 24 jam. Total yang sama tidak dipakai pesanan lain selama 48 jam.

`used_at` di tabel `payment_key` adalah waktu laporan terakhir dari HP. Kalau sudah lama tidak berubah padahal ada pembayaran, cek HP-nya. Kiriman yang ditolak bisa dilihat dengan:

```powershell
npx supabase logs --remote --service edge --search receive_payment
```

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

## Online di Cloudflare

Website dipasang sebagai Cloudflare Worker yang tersambung ke repo GitHub ini. Setiap `git push` ke `main` memperbarui website sendiri. Pengaturannya ada di `aelstr-frontend/wrangler.jsonc`.

Isian saat menyambungkan repo:

| Isian | Nilai |
| --- | --- |
| Nama Worker | `aelstr`, harus sama dengan `name` di `wrangler.jsonc` |
| Root directory | `aelstr-frontend` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build variables | `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`, nilainya sama dengan `.env.local` |

Variabelnya dibaca saat build. Kalau diisi atau diubah belakangan, jalankan build ulang.

Setelah alamat website didapat, ganti `site_url` di `config.jsonc` dengan alamat itu, lalu ulangi `config push`.
