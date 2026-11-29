# SiPres

SiPres (Sistem Informasi Presensi Siswa) adalah sistem pencatatan kehadiran siswa berbasis web dan mobile. Sistem ini menggabungkan pemindaian kartu fisik ber-QR di gerbang sekolah, dashboard administrasi untuk guru dan staf, serta aplikasi pemantauan kehadiran untuk orang tua murid.

Proses pemindaian di gerbang berjalan di jaringan lokal (LAN) ke server sekolah agar presensi tetap berfungsi saat internet mati. Saat koneksi internet tersedia, server meneruskan status kehadiran ke ponsel orang tua melalui Firebase Cloud Messaging (FCM).

---

## Struktur Direktori

Repositori ini terdiri dari beberapa komponen utama:

- `backend/`: Layanan API menggunakan Node.js (Express), Sequelize, database MySQL/MariaDB, dan integrasi Firebase Cloud Messaging.
- `frontend/`: Dashboard web untuk admin dan guru menggunakan React, TypeScript, Vite, dan Tailwind CSS.
- `mobile_kiosk/`: Aplikasi pemindai kartu di tablet gerbang menggunakan Flutter.
- `mobile_parent/`: Aplikasi pemantauan presensi untuk orang tua siswa menggunakan Flutter.

---

## Gambaran Komponen

### 1. Backend API (`backend/`)

Server menangani autentikasi pengguna, pencatatan log kehadiran gerbang, dan distribusi data.

- Menggunakan middleware validasi hardware (`X-Device-Token`) agar request scan hanya diterima dari perangkat tablet gerbang yang sah.
- Menerapkan batasan waktu (cooldown) 60 detik per siswa untuk mencegah tap ganda yang tidak disengaja.
- Mengirim notifikasi push ke aplikasi orang tua secara asinkron saat tap berhasil dicatat.
- Menyediakan endpoint ekspor dan impor data siswa atau rekap kehadiran dalam format Excel.

### 2. Web Portal (`frontend/`)

Aplikasi web yang ditujukan bagi staf sekolah dan guru.

- Manajemen data siswa, kelas, guru, dan perangkat tablet gerbang.
- Fitur cetak kartu QR siswa, baik per individu maupun cetak massal satu kelas.
- Impor data master siswa langsung dari file Excel.
- Hak akses terpisah untuk staf tata usaha dan guru.

### 3. Tablet Pemindai Gerbang (`mobile_kiosk/`)

Aplikasi Android yang dipasang pada tablet di pos satpam atau gerbang sekolah.

- Kamera aktif terus-menerus untuk mendeteksi QR kartu pelajar.
- Mengirim ID perangkat Android (`Android ID`) di setiap transaksi presensi.
- Memberikan sinyal visual (border hijau/merah) dan audio (beep sukses atau buzzer error) setelah pemindaian.
- Menyediakan menu konfigurasi alamat server (IP lokal) yang dilindungi kode PIN.

### 4. Aplikasi Orang Tua (`mobile_parent/`)

Aplikasi ponsel untuk wali murid memantau kehadiran anak.

- Masuk menggunakan token unik 8 karakter yang diterbitkan pihak sekolah, tanpa perlu mendaftar email atau kata sandi.
- Menerima notifikasi langsung saat kartu siswa di-tap di gerbang.
- Menampilkan status jam masuk, jam pulang, dan riwayat presensi harian.

---

## Kebutuhan Sistem

Sebelum menjalankan proyek, pastikan perangkat Anda telah terpasang:

- Node.js (versi 18 atau lebih baru)
- MariaDB atau MySQL
- Flutter SDK (versi 3.24 atau lebih baru)
- Android Studio / Android SDK untuk build aplikasi mobile

---

## Panduan Menjalankan Proyek

### 1. Menjalankan Backend

Masuk ke folder `backend`, pasang dependensi, dan atur environment:

```bash
cd backend
npm install
```

Salin atau buat file konfigurasi `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=sipres_db
DB_USER=root
DB_PASS=password
JWT_SECRET=rahasia_jwt
CORS_ORIGINS=http://localhost:5173
```

Jalankan server dalam mode pengembangan:

```bash
npm run dev
```

### 2. Menjalankan Web Portal

Masuk ke folder `frontend` dan jalankan Vite dev server:

```bash
cd frontend
npm install
npm run dev
```

Buka URL yang ditampilkan di terminal (biasanya `http://localhost:5173`).

### 3. Menjalankan Aplikasi Mobile

Untuk `mobile_kiosk` atau `mobile_parent`, pastikan emulator berjalan atau perangkat Android terhubung via USB debugging:

```bash
# Untuk tablet gerbang
cd mobile_kiosk
flutter pub get
flutter run

# Untuk aplikasi orang tua
cd mobile_parent
flutter pub get
flutter run
```

---
