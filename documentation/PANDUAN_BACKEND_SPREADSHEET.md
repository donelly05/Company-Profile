# Panduan Lengkap: Membuat Backend & Database dengan Google Spreadsheet

Panduan ini disusun khusus agar mudah dipahami langkah demi langkah, bahkan jika Anda belum pernah menyentuh pemrograman backend sebelumnya.

---

## 💡 Konsep Sederhana: Bagaimana Sistem Ini Bekerja?

Bayangkan alurnya seperti sebuah kantor:
1. **Google Spreadsheet:** Lemari arsip tempat semua data tersimpan rapi dalam bentuk tabel (daftar pengguna, role, dan artikel berita).
2. **Google Apps Script:** Resepsionis/petugas arsip yang bertugas mengambil, menambah, atau mengubah data di dalam lemari arsip atas perintah yang sah.
3. **Website Next.js:** Toko / etalase depan tempat pengunjung dan admin berinteraksi.
4. **Kunci Rahasia (*Secret Token*):** Sandi rahasia yang hanya diketahui oleh toko Anda dan petugas arsip, sehingga **orang luar dari internet tidak bisa mengacak-acak spreadsheet Anda**.

```
[ Pengunjung di Browser ]
         │
         ▼
[ Server Website GreenLoop (Next.js) ] ── (Kunci Rahasia) ──► [ Google Apps Script ] ──► [ Google Spreadsheet ]
```

---

## 📋 Prasyarat Sebelum Memulai

Pastikan Anda memiliki:
- Akun Google aktif (Gmail / Google Workspace).
- File kode backend yang sudah disiapkan di dalam proyek ini:
  - [`code.gs`](file:///d:/Pribadi/IT/Company-Profile/code.gs) *(pengatur alur simpan/ambil/hapus data)*
  - [`setup.gs`](file:///d:/Pribadi/IT/Company-Profile/setup.gs) *(pembuat tabel dan data awal otomatis)*

---

## 🛠️ Langkah Demi Langkah Pembuatan

### Langkah 1: Buat Google Spreadsheet Baru
1. Buka browser Anda dan kunjungi: **[sheets.new](https://sheets.new)**
2. Beri judul spreadsheet di pojok kiri atas, contoh: **`GreenLoop Database`**.
3. Biarkan spreadsheet masih kosong (jangan isi kolom apa pun secara manual, nanti kode yang akan mengisinya otomatis).

---

### Langkah 2: Buka Editor Google Apps Script
1. Pada menu navigasi atas Google Spreadsheet, klik:
   **Ekstensi** (*Extensions*) ➔ **Apps Script**.
2. Tab baru akan terbuka menampilkan antarmuka editor kode Google Apps Script.
3. Di pojok kiri atas, ubah judul proyek dari *Untitled project* menjadi **`GreenLoop Backend API`**.

---

### Langkah 3: Masukkan Kode `code.gs`
1. Di panel kiri, perhatikan daftar file. Klik file **`Code.gs`** yang sudah ada.
2. Di area editor sebelah kanan, **hapus semua teks bawaan** (seperti `function myFunction() { ... }`).
3. Buka file [`code.gs`](file:///d:/Pribadi/IT/Company-Profile/code.gs) di folder proyek Anda:
   - Pilih semua teks (`Ctrl + A`) lalu salin (`Ctrl + C`).
4. Tempelkan (`Ctrl + V`) ke editor Apps Script.
5. Klik ikon **Simpan** 💾 (atau tekan `Ctrl + S`).

---

### Langkah 4: Tambahkan File `setup.gs`
1. Di panel kiri Apps Script, klik tombol **+ (Tambahkan file)** di samping menu *Files / File*.
2. Pilih opsi **Script**.
3. Beri nama file: **`setup`** (tanpa menulis `.gs` lagi), lalu tekan `Enter`.
4. Buka file [`setup.gs`](file:///d:/Pribadi/IT/Company-Profile/setup.gs) di proyek lokal Anda:
   - Pilih semua teks (`Ctrl + A`) lalu salin (`Ctrl + C`).
5. Tempelkan (`Ctrl + V`) ke file `setup.gs` di Apps Script.
6. Klik ikon **Simpan** 💾 (`Ctrl + S`).

---

### Langkah 5: Pasang Kunci Rahasia (*Script Properties*)
Langkah ini sangat penting agar spreadsheet terlindungi dari akses ilegal:

1. Di bilah menu paling kiri Apps Script, klik ikon roda gigi ⚙️ (**Setelan Project / Project Settings**).
2. Gulir ke bagian paling bawah hingga menemukan **Properti Skrip** (*Script Properties*).
3. Klik tombol **Tambahkan properti skrip** (*Add script property*).
4. Masukkan data berikut:
   - **Properti:** `APPS_SCRIPT_SECRET`
   - **Nilai:** Buat kata sandi rahasia Anda sendiri, misalnya: `greenloop_secret_token_2026!`
   *(Catat nilai ini, karena akan dimasukkan ke file `.env.local` website Anda nanti).*
5. Klik **Simpan properti skrip**.

---

### Langkah 6: Jalankan Inisiasi Tabel Otomatis
Sekarang kita akan membuat tabel dan akun admin awal secara otomatis:

1. Kembali ke editor kode dengan mengklik ikon **`< >` (Editor)** di bilah kiri atas.
2. Di bagian atas layar, di sebelah kanan tombol *Debug*, terdapat menu dropdown pilihan fungsi:
   - Klik dropdown tersebut dan pilih fungsi **`initTables`**.
3. Klik tombol **Jalankan** (*Run*).
4. Google akan menampilkan jendela persetujuan akses (**Izin Diperlukan / Authorization Required**):
   - Klik **Tinjau Izin** (*Review permissions*).
   - Pilih akun Google Anda.
   - Jika muncul peringatan *"Google belum memverifikasi aplikasi ini"* (*Google hasn't verified this app*):
     - Klik tautan kecil **Lanjutan** (*Advanced*) di bagian kiri bawah.
     - Klik tautan **Buka GreenLoop Backend API (tidak aman)** / *Go to project (unsafe)*.
   - Klik tombol **Izinkan** (*Allow*).
5. Proses akan berjalan selama beberapa detik hingga muncul tulisan *Eksekusi selesai* (*Execution completed*).
6. **Buka kembali tab Google Spreadsheet Anda!** Anda akan melihat tabel-tabel berikut telah tercipta dengan header warna hijau hutan (*Forest Green*):
   - 📑 **`Roles`**: Berisi role sistem `admin` dan `user`.
   - 📑 **`Users`**: Berisi akun administrator awal (`admin@gmail.com`).
   - 📑 **`News`**: Berisi 3 artikel wawasan awal GreenLoop.

---

### Langkah 7: Publikasikan sebagai Web App (Deploy)
Agar server Next.js bisa berkomunikasi dengan Apps Script:

1. Di pojok kanan atas Apps Script, klik tombol biru **Terapkan** (*Deploy*) ➔ pilih **Deployment baru** (*New deployment*).
2. Di jendela yang muncul, klik ikon roda gigi ⚙️ di samping *Pilih jenis*, lalu pilih **Aplikasi web** (*Web app*).
3. Isi kolom pengaturan persis seperti berikut:
   - **Deskripsi:** `GreenLoop Production API v1`
   - **Jalankan sebagai** (*Execute as*): **Saya** (*Me - email Anda*) ⚠️ *Wajib!*
   - **Yang memiliki akses** (*Who has access*): **Siapa saja** (*Anyone*) ⚠️ *Wajib!*
4. Klik tombol **Terapkan** (*Deploy*).
5. Setelah beberapa detik, jendela akan menampilkan **URL Aplikasi web** (*Web app URL*).
   - Bentuk URL-nya seperti: `https://script.google.com/macros/s/AKfycbx.../exec`
   - Klik tombol **Salin** (*Copy*) di samping URL tersebut.

---

### Langkah 8: Hubungkan ke Website GreenLoop
Sekarang sambungkan URL tersebut ke website lokal Anda:

1. Di folder proyek website Anda, buka atau buat file bernama **`.env.local`** (berada di root proyek sejajar dengan `package.json`).
2. Masukkan konfigurasi berikut:

```env
# URL dari hasil Deploy Apps Script di Langkah 7
APPS_SCRIPT_URL=https://script.google.com/macros/s/KODE_DEPLOYMENT_ANDA/exec

# Kunci rahasia yang Anda buat di Langkah 5
APPS_SCRIPT_SECRET=greenloop_secret_token_2026!

# Kunci sesi internal website (bebas minimal 32 karakter)
AUTH_SECRET=greenloop_jwt_secret_key_minimum_32_characters_long_2026

# Alamat website lokal
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. Simpan file `.env.local`.

---

## ✅ Cara Menguji Koneksi Berhasil

1. Buka terminal proyek Anda dan jalankan:
   ```bash
   npm run dev
   ```
2. Buka browser di: **`http://localhost:3000/login`**
3. Masuk dengan akun administrator default:
   - **Email:** `admin@gmail.com`
   - **Password:** `123456`
4. Masuk ke menu **Kelola Berita** (`/dashboard/news`):
   - Klik tombol **Buat Artikel Baru**.
   - Masukkan judul, isi berita, dan klik **Terbitkan Artikel**.
5. Buka tab **Google Spreadsheet** Anda:
   - Klik sheet **`News`**.
   - Anda akan melihat baris artikel baru yang baru saja Anda buat langsung tercatat di spreadsheet secara *real-time*!

---

## 🔄 Bagaimana Cara Update Jika Ada Fitur Baru di Masa Depan?

Jika nantinya ada tabel baru yang ditambahkan (misalnya tabel `Orders` untuk sistem booking):
1. Buka kembali Google Apps Script.
2. Perbarui kode di `code.gs` atau `setup.gs`.
3. Klik dropdown fungsi ➔ pilih `initTables` ➔ klik **Jalankan** (untuk menambahkan tabel baru tanpa merusak data lama).
4. Klik tombol **Terapkan** (*Deploy*) ➔ **Kelola deployment** (*Manage deployments*).
5. Klik ikon pensil ✏️ (*Edit*) pada deployment aktif.
6. Pada bagian **Versi** (*Version*), pilih **Versi baru** (*New version*).
7. Klik **Terapkan**. URL tidak akan berubah dan website langsung terhubung ke versi terbaru.

