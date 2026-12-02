# Progres Proyek - GreenLoop

Terakhir diperbarui: 23 November 2026
Posisi saat ini: **Step 3 Selesai (Menunggu Konfirmasi Masuk ke Step 4 - Deploy & Maintenance)**

## Checklist
- [x] Inisiasi (data usaha & desain terkumpul)
- [x] STEP 1 - Landing page
  - [x] Setup proyek Next.js 14 App Router + Tailwind CSS
  - [x] Implementasi sistem desain *Ecological Modernism*
  - [x] Hero section, About section, Service section, News section, Contact + Google Maps
  - [x] Navbar responsif (dengan scrollspy & animasi transisi mulus) & Footer
  - [x] Konfigurasi terpusat di `src/config/site.ts`
  - [x] Dikonfirmasi pengguna
- [x] STEP 2 - User management & dashboard
  - [x] Arsitektur keamanan: Browser -> Server Next.js -> Apps Script Web App -> Google Spreadsheet
  - [x] File backend Apps Script: `code.gs` (CRUD generic handler) dan `setup.gs` (inisiasi tabel idempoten) di root project (aman di `.gitignore`)
  - [x] Dokumentasi lengkap langkah setup Google Sheet di `/documentation/SETUP.md` dan `/documentation/PANDUAN_BACKEND_SPREADSHEET.md`
  - [x] Integrasi Live Google Spreadsheet: URL deployment Web App terpasang di `.env.local` dan terverifikasi aktif
  - [x] Halaman Autentikasi: Login (`/login`) & Registrasi akun pengguna baru (`/register`)
  - [x] Keamanan Kata Sandi: Enkripsi satu arah dengan Bcryptjs (10 rounds) & cookie sesi JWT bertanda tangan (HttpOnly)
  - [x] Proteksi Rute: Middleware server-side mengecek sesi dan role admin untuk seluruh rute `/dashboard/*`
  - [x] Akun Admin Awal: `admin@gmail.com` / `123456` (tersimpan dalam bentuk hash, dilengkapi form ganti password)
  - [x] Dashboard Admin:
    - [x] Ikhtisar / Overview (`/dashboard`): 4 metrik status, peringatan keamanan password, tautan aksi cepat
    - [x] Manajemen User (`/dashboard/users`): Cari user, tambah user, ubah role, aktif/nonaktif, hapus (terproteksi anti self-delete & anti delete last admin)
    - [x] Manajemen Role (`/dashboard/roles`): Daftar role, tambah & ubah role kustom, kelola permissions, role sistem terkunci aman
    - [x] CRUD Berita (`/dashboard/news`): Tulis berita, upload thumbnail media, status live/draft, pratinjau, hapus berita
    - [x] Profil & Keamanan (`/dashboard/profile`): Lihat detail identitas & formulir ubah kata sandi administrator
  - [x] Modul Media Storage (`src/lib/storage.ts`): Penyimpanan media lokal terisolasi di `public/uploads/` dengan validasi ukuran & tipe file
  - [x] Sinkronisasi Landing Page: Bagian berita di landing page kini otomatis menampilkan artikel aktif dari database
  - [x] Pengujian otomatis menyeluruh: 8 skenario integrasi lolos 100% (login gagal, login admin, register user, blokir RBAC, CRUD berita, sinkronisasi publik)
  - [x] Dikonfirmasi pengguna
- [x] STEP 3 - Pemesanan (Sistem Pemesanan / Booking dengan QRIS)
  - [x] Skema tabel `Orders` & model terintegrasi (id, user_id, service_id, service_name, volume_estimate, pickup_date, pickup_time, pickup_address, contact_name, whatsapp_number, total_amount, status, notes, admin_notes, created_at, updated_at)
  - [x] Slot / Tempat QRIS Standar Nasional: File siap pakai di `public/images/qris-placeholder.svg` & konfigurasi di `src/config/site.ts`
  - [x] Formulir Booking Layanan (`/booking`): Terintegrasi dengan 6 layanan GreenLoop, estimasi muatan, jadwal penjemputan, alamat lengkap, kontak WhatsApp, dan perhitungan deposit otomatis
  - [x] Halaman Pembayaran QRIS (`/payment/[id]`): Menampilkan display QRIS, detail tiket, total nominal, instruksi bayar step-by-step, tombol salin nominal, unduh QRIS, dan tombol konfirmasi WhatsApp
  - [x] Portal "Pesanan Anda" (`/orders`): Pelacakan status tiket realtime (`menunggu_konfirmasi`, `dikonfirmasi`, `dibatalkan`), banner selamat konfirmasi pembayaran, dan kontak admin langsung
  - [x] Menu Navigasi Navbar: Otomatis memunculkan menu "Pesanan Anda" bagi pengguna yang sudah login
  - [x] Dashboard Admin Pesanan (`/dashboard/orders`):
    - [x] Metrik ringkasan (Total pesanan, Menunggu konfirmasi, Dikonfirmasi, Total deposit)
    - [x] Filter status & pencarian tiket
    - [x] Tombol "Konfirmasi Pembayaran"
    - [x] Tombol "Tolak / Batalkan" dengan input modal alasan pembatalan
    - [x] Pintasan otomatis "Hubungi via WhatsApp" (`wa.me`) dengan template pesan sopan
  - [x] Proteksi Rute & Keamanan Data: Pelanggan hanya dapat melihat tiket pesanannya sendiri, akses status update hanya untuk admin
  - [x] Pengujian otomatis: 9 skenario integrasi lolos 100% (`scratch/test-step3.mjs`)
  - [ ] Dikonfirmasi pengguna
- [ ] STEP 4 - Deploy & maintenance
  - [ ] Deploy ke Vercel
  - [ ] Dikonfirmasi pengguna

## Catatan & Keputusan Teknis
- **Keamanan Token & Spreadsheet:** Google Apps Script dilindungi dengan secret token di *Script Properties*. Browser pengguna tidak memiliki akses langsung ke spreadsheet, seluruh request diproses melalui API Next.js.
- **Penyimpanan Media & Vercel:** File upload disimpan secara lokal di `public/uploads/`. Pada Step 4, modul `src/lib/storage.ts` siap dialihkan ke penyimpanan cloud (Vercel Blob / Cloudinary) sebelum live ke production Vercel.
- **Kredensial Admin:** Password default `123456` untuk `admin@gmail.com` wajib diubah sebelum website dirilis publik.

## Cara Menjalankan Secara Lokal
```bash
npm run dev
```
- Akses website utama: `http://localhost:3000`
- Akses portal login: `http://localhost:3000/login`
- Akses dashboard admin: `http://localhost:3000/dashboard`
