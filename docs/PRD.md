# Product Requirement Document (PRD)

## Sistem Informasi Presensi Siswa (SiPres)

---

## 1. Executive Summary & Objectives

**SiPres (Sistem Informasi Presensi Siswa)** adalah sistem presensi terpadu berbasis Web dan Mobile yang dirancang untuk mengelola presensi siswa secara real-time. Sistem ini menggunakan arsitektur **Local-First** untuk proses pemindaian kartu siswa di gerbang sekolah guna menjamin kecepatan dan keandalan (bebas dari ketergantungan koneksi internet), serta memanfaatkan infrastruktur **Cloud** untuk pengiriman notifikasi dan pemantauan jarak jauh oleh orang tua.

### Tujuan Utama:

1. **Kecepatan & Keandalan Transaksi Presensi:** Memproses pemindaian kartu di gerbang dengan response time $< 0.5$ detik via jaringan lokal (LAN).
2. **Keamanan Aplikasi Scan (Device Binding):** Memastikan hanya perangkat tablet gerbang terdaftar yang dapat memproses transaksi presensi.
3. **Transparansi:** Menyajikan _real-time push notification_ dan _live monitoring_ bagi orang tua siswa melalui Firebase Cloud Messaging (FCM).

---

## 2. User Roles & Access Control (RBAC Matrix)

Sistem membagi pengguna ke dalam **3 Role Utama** berbasis permission flag:

1. **Admin (IT / TU):** Pengelolaan master data, registrasi tablet, cetak kartu, dan manajemen sistem.
2. **Guru (Mapel / Wali Kelas / BK):** Penginputan presensi kelas, persetujuan surat izin/sakit, override status presensi, dan rekapitulasi data.
3. **Orang Tua / Siswa:** Monitoring timeline kehadiran dan penerima notifikasi real-time.

### RBAC Permission Matrix

| Fitur / Modul Operasional                       | Admin | Guru Mapel | Wali Kelas | Guru BK | Orang Tua |
| :---------------------------------------------- | :---: | :--------: | :--------: | :-----: | :-------: |
| Kelola Master Data (Siswa, Guru, Mapel, Kelas)  | **X** |     -      |     -      |    -    |     -     |
| Pendaftaran Device Tablet (`Android ID`)        | **X** |     -      |     -      |    -    |     -     |
| Generate & Print QR Code Kartu Siswa (Isi: NIS) | **X** |     -      |     -      |    -    |     -     |
| User Account & Role/Permission Mapping          | **X** |     -      |     -      |    -    |     -     |
| Import & Export Data Massal via Excel           | **X** |     -      |     -      |  **X**  |     -     |
| Input Presensi Kelas (Per Jam Pelajaran)        |   -   |   **X**    |     -      |    -    |     -     |
| Input Status Non-Gerbang (Sakit, Izin, Dispen)  |   -   |     -      |   **X**    |    -    |     -     |
| Monitoring Dashboard & Flagging Indikasi Fraud  | **X** |     -      |   **X**    |  **X**  |     -     |
| Export Rekap Presensi Periodik ke Excel         | **X** |     -      |   **X**    |  **X**  |     -     |
| Terima Push Notification FCM Real-time          |   -   |     -      |     -      |    -    |   **X**   |
| Monitor Live Timeline Kehadiran Anak            |   -   |     -      |     -      |    -    |   **X**   |

---

## 3. System Architecture & Network Topology

SiPres menggunakan pendekatan **Hybrid Local-First / Cloud-Online**.

```
  [ TABLET GERBANG DEPAN ]         [ TABLET GERBANG BELAKANG ]
    (IP: 172.16.10.x/24)               (IP: 10.50.50.x/24)
             │                                   │
             └───────────────┬───────────────────┘
                             │ (Request LAN Direct)
                             ▼
            ┌─────────────────────────────────┐
            │   SERVER LOKAL SEKOLAH          │
            │   (IP: 10.10.70.167)            │
            │   - Node.js Backend API         │
            │   - MariaDB Database Engine     │
            └────────────────┬────────────────┘
                             │
             ┌───────────────┴───────────────┐
             │                               │
             ▼ (Internet Outbound)           ▼ (Cloudflare Tunnel)
 ┌──────────────────────┐        ┌──────────────────────┐
 │ Firebase Cloud       │        │ Cloudflare Edge      │
 │ Messaging (FCM)      │        │ (sipres.sekolah.sch) │
 └──────────┬───────────┘        └──────────┬───────────┘
            │                               │
            ▼ (Push Notification)           ▼ (Web / Monitoring App)
 ┌──────────────────────────────────────────────────────┐
 │         HP ORANG TUA / GURU DI LUAR SEKOLAH          │
 └──────────────────────────────────────────────────────┘
```

### Spesifikasi Alur Komunikasi:

1. **Lokal Scanning (Gerbang):** Tablet berkomunikasi langsung via IP Lokal (`http://10.10.70.167/api/v1/gate/scan`). Menjamin presensi gerbang tetap berjalan meskipun koneksi internet luar terputus.
2. **Outbound Notification:** Server lokal mengeksekusi panggilan asynchronous ke FCM Gateway untuk mengirim notifikasi ke HP Orang Tua ketika internet aktif.
3. **Inbound Tunneling:** Pengguna luar (Orang Tua / Guru) mengakses portal via Cloudflare Tunnel (`sipres.sekolah.sch.id`) yang terhubung aman ke server lokal.

---

## 4. Keamanan, Validasi, & Anti-Kloning

### 4.1 Device Binding (`X-Device-Token`)

Aplikasi _Kiosk Scan_ dibangun dari **Single Universal App**. Pembedaan lokasi gerbang dikelola via registrasi perangkat:

```
  Request dari Tablet (Header: X-Device-Token)
                       │
                       ▼
         ┌──────────────────────────┐
         │ Backend Authorization    │
         │ Check: `devices` table   │
         └─────────────┬────────────┘
                       │
             ┌─────────┴─────────┐
             │ Apakah ID Valid?  │
             └────┬──────────┬───┘
               Ya │          │ Tidak
                  ▼          ▼
             [200 OK]   [403 Forbidden]
```

- Every request carries the tablet's hardware `Android ID` in the `X-Device-Token` header.
- Attempts to clone the APK to unauthorized personal devices are rejected with HTTP `403 Forbidden`.
- Mapping Example:
  - `Android ID: ABC-123` $\rightarrow$ Gate: **Gerbang Depan**
  - `Android ID: XYZ-789` $\rightarrow$ Gate: **Gerbang Belakang**

### 4.2 Anti Double-Scan (Cooldown Rate Limiting Middleware)

Untuk menghindari pencatatan ganda akibat ketidaksengajaan tap ulang dalam waktu singkat, backend menerapkan **cooldown rate-limiting**:

- **Rule Cooldown:** Nis yang sama hanya dapat dicatat kembali setelah $T \ge 60$ detik dari transaksi sukses terakhir pada status yang sama (Masuk/Pulang).
- **Format QR Code:** Payload QR Code murni berisi **NIS Siswa** (contoh: `20261001`).

---

## 5. Functional Requirements & Flow Process

### 5.1 Scan Gerbang (Check-In / Check-Out)

1. Siswa menempelkan QR Code kartu ke kamera Tablet Gerbang.
2. Tablet mengirim `POST /api/v1/gate/scan` membawa body `{ "nis": "20261001" }` dan Header `X-Device-Token`.
3. Server memvalidasi token perangkat, status keaktifan kartu, dan batas waktu cooldown.
4. Data dicatat ke tabel `attendance_logs`.
5. Server mengembalikan response `200 OK`, Tablet menampilkan visual sukses (hijau) & memutar audio beep.
6. Server memicu worker background untuk mengirim FCM Push Notification ke HP Orang Tua.

### 5.2 Override Presensi Kelas (Mitigasi Titip QR)

1. Guru Mapel membuka Web Dashboard $\rightarrow$ Pilih Mata Pelajaran & Kelas.
2. Sistem menampilkan daftar siswa beserta status scan gerbang hari itu.

---

## 7. Tech Stack Recommendations

- **Backend Runtime:** Node.js (Express.js or Fastify)
  - _Reasoning:_ Asynchronous I/O execution for handling high-throughput parallel requests at peak scanning hours (06:30 - 07:15 AM).
- **Database:** MariaDB / MySQL 8.0
  - _Reasoning:_ Robust relational integrity, efficient composite indexing on log queries, easy maintenance.
- **Mobile Application:** Flutter (Dart)
  - _Reasoning:_ Cross-platform capabilities for building the Tablet Kiosk app (camera integration) and Parent Monitoring app from a single codebase.
- **Web Admin & Teacher Dashboard:** React.js / Vite + Tailwind CSS
  - _Reasoning:_ Fast, lightweight, responsive UI rendering for quick attendance audits and overrides.
- **Notification Engine:** Firebase Cloud Messaging (FCM)
  - _Reasoning:_ Industry-standard cross-platform push notifications.

---

## 8. Non-Functional Requirements

1. **Performance:** Gate scan API execution time must remain $< 500\text{ ms}$ under a load of 1,000 requests per 15-minute window.
2. **Reliability:** Local attendance capture must continue operating without interruption during external WAN/Internet outages.
3. **Data Integrity:** Cooldown window enforce minimal 60 seconds gap between duplicate NIS requests.
