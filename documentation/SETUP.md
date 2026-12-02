# Panduan Setup Database Google Spreadsheet (Step 2)

Website **GreenLoop** menggunakan Google Spreadsheet sebagai basis data (database) yang dihubungkan melalui **Google Apps Script Web App**.

---

### Mengapa Menggunakan Arsitektur Ini?
Alur koneksi data:
```
Browser Pengguna -> Server Next.js (Aman) -> Google Apps Script -> Google Spreadsheet
```
> **Catatan Keamanan:** Browser pengguna tidak pernah memanggil Apps Script atau Google Spreadsheet secara langsung. Seluruh permintaan disaring oleh server Next.js menggunakan **kunci rahasia (Secret Token)**, sehingga data spreadsheet tidak dapat diakses atau dimanipulasi oleh pihak luar.

---

### Langkah Demi Langkah Menyiapkan Database

#### 1. Buat Google Spreadsheet Baru
1. Buka [Google Spreadsheet](https://sheets.new) di browser Anda.
2. Beri nama spreadsheet, misalnya: **`GreenLoop Database`**.

#### 2. Buka Editor Google Apps Script
1. Pada menu atas spreadsheet, klik **Ekstensi (Extensions)** > **Apps Script**.
2. Anda akan diarahkan ke halaman editor kode Apps Script.

#### 3. Masukkan Kode `code.gs` dan `setup.gs`
1. Di panel kiri file, klik file `Code.gs` yang sudah ada, lalu **hapus seluruh isinya**.
2. Buka file [`code.gs`](file:///d:/Pribadi/IT/Company-Profile/code.gs) di proyek lokal Anda, salin (*copy*) seluruh isinya, lalu tempel (*paste*) ke editor Apps Script.
3. Di panel kiri Apps Script, klik tombol **+ (Tambah file)** > pilih **Script**, lalu beri nama **`setup`**.
4. Buka file [`setup.gs`](file:///d:/Pribadi/IT/Company-Profile/setup.gs) di proyek lokal Anda, salin seluruh isinya, lalu tempel ke file `setup.gs` di Apps Script.
5. Klik ikon **Simpan (Save)** (ikon disket) atau tekan `Ctrl + S`.

#### 4. Buat Kunci Rahasia (Script Properties)
1. Di menu bilah kiri Apps Script, klik ikon roda gigi **Setelan Project (Project Settings)**.
2. Gulir ke bawah ke bagian **Properti Skrip (Script Properties)**, lalu klik **Tambahkan properti skrip**.
3. Masukkan:
   - **Properti:** `APPS_SCRIPT_SECRET`
   - **Nilai:** Buat kata sandi rahasia yang kuat (misalnya: `greenloop_super_secret_2026!xyz`)
4. Klik **Simpan properti skrip**.

#### 5. Jalankan Inisiasi Tabel Otomatis
1. Kembali ke tab editor kode (ikon `< >` di bilah kiri).
2. Di bagian atas, pada dropdown fungsi (di sebelah tombol "Jalankan"), pilih fungsi **`initTables`**.
3. Klik tombol **Jalankan (Run)**.
4. Google akan meminta izin akses (*Authorization Required*):
   - Klik *Tinjau Izin (Review permissions)* -> pilih akun Google Anda.
   - Jika muncul peringatan *"Google hasn't verified this app"*, klik **Advanced (Lanjutan)** di kiri bawah -> klik **Go to Untitled project (unsafe)**.
   - Klik **Allow (Izinkan)**.
5. Setelah selesai, periksa kembali Google Spreadsheet Anda! Anda akan melihat 3 tabel otomatis:
   - **`Roles`** (berisi role `admin` dan `user`)
   - **`Users`** (berisi akun default `admin@gmail.com`)
   - **`News`** (berisi 3 artikel wawasan awal)

#### 6. Publikasikan sebagai Web App (Deployment)
1. Di pojok kanan atas Apps Script, klik tombol biru **Terapkan (Deploy)** > **Deployment baru (New deployment)**.
2. Klik ikon roda gigi di samping *Pilih jenis* > pilih **Aplikasi web (Web app)**.
3. Konfigurasikan:
   - **Deskripsi:** `GreenLoop API v1`
   - **Jalankan sebagai (Execute as):** **Saya (email Anda)** *(Penting!)*
   - **Yang memiliki akses (Who has access):** **Siapa saja (Anyone)** *(Penting!)*
4. Klik **Terapkan (Deploy)**.
5. Salin **URL Aplikasi Web** yang berakhiran `/exec`.

#### 7. Masukkan ke `.env.local` Proyek Lokal
Buka file `.env.local` di root proyek website Anda, lalu isi:
```env
APPS_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID_ANDA/exec
APPS_SCRIPT_SECRET=greenloop_super_secret_2026!xyz
AUTH_SECRET=kunci_jwt_rahasia_acak_minimal_32_karakter_bebas
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

### Cara Memperbarui Deployment Saat Kode Berubah
Jika di kemudian hari ada penambahan fitur (misalnya tabel baru di Step 3):
1. Buka Apps Script > perbarui kodenya.
2. Klik **Terapkan (Deploy)** > **Kelola deployment (Manage deployments)**.
3. Klik ikon pensil (Edit) di deployment aktif.
4. Pada dropdown **Versi**, pilih **Versi baru (New version)**.
5. Klik **Terapkan**. URL deployment akan tetap sama.

---

### Kredensial Awal Administrator
- **Email:** `admin@gmail.com`
- **Kata Sandi:** `123456`

> [!WARNING]
> Kredensial ini bersifat publik dan hanya untuk pengujian lokal. **Segera ganti kata sandi admin** melalui menu Profil di Dashboard sebelum website dipublikasikan ke production!

