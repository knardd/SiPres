# DESIGN.md — SiPres

## 1. Design Direction

SiPres menggunakan gaya desain **Modern Minimalist, Clean, dan Professional**.

Antarmuka harus terlihat modern, sederhana, elegan, dan fungsional. Desain mengutamakan keterbacaan, konsistensi visual, serta kemudahan penggunaan tanpa dekorasi yang tidak diperlukan.

**Design Keywords:**

- Modern Minimalist
- Clean Interface
- Professional
- Light Theme
- Consistent
- Functional

## 2. Color System

Gunakan warna putih sebagai warna dominan dengan biru sebagai identitas visual utama.

| Token          | Hex     | Usage                             |
| -------------- | ------- | --------------------------------- |
| Primary        | #2563EB | Warna utama dan elemen interaktif |
| Primary Hover  | #1D4ED8 | Hover dan active interaction      |
| Primary Light  | #EFF6FF | Highlight dan subtle background   |
| Background     | #F8FAFC | Background utama                  |
| Surface        | #FFFFFF | Surface dan container             |
| Border         | #E2E8F0 | Border dan divider                |
| Text Primary   | #0F172A | Teks utama                        |
| Text Secondary | #64748B | Teks sekunder                     |
| Success        | #16A34A | Status berhasil                   |
| Warning        | #D97706 | Status peringatan                 |
| Danger         | #DC2626 | Status error                      |
| Info           | #0284C7 | Informasi                         |

Hindari penggunaan warna aksen secara berlebihan. Warna status harus digunakan secara konsisten.

## 3. Typography

Gunakan **Inter** sebagai font utama untuk seluruh aplikasi.

Pedoman tipografi:

- Gunakan hierarki ukuran teks yang jelas.
- Heading menggunakan font weight Semibold atau Bold.
- Body text menggunakan Regular.
- Label dan metadata menggunakan ukuran lebih kecil.
- Hindari penggunaan terlalu banyak variasi font weight.
- Prioritaskan keterbacaan pada berbagai ukuran layar.

## 4. Spacing & Sizing

Gunakan sistem spacing berbasis kelipatan 4px.

| Token | Value |
| ----- | ----- |
| 1     | 4px   |
| 2     | 8px   |
| 3     | 12px  |
| 4     | 16px  |
| 5     | 20px  |
| 6     | 24px  |
| 8     | 32px  |
| 10    | 40px  |
| 12    | 48px  |

Pastikan jarak antar elemen konsisten dan tidak terlalu rapat maupun terlalu luas.

## 5. Shape & Elevation

Gunakan bentuk yang sederhana dan proporsional.

- Border radius: 6px–12px.
- Gunakan border tipis untuk pemisah elemen.
- Shadow bersifat subtle dan hanya digunakan jika diperlukan.
- Hindari shadow yang terlalu kuat.
- Hindari penggunaan rounded-full pada elemen yang tidak membutuhkannya.
- Jaga proporsi ukuran komponen agar terlihat seimbang.

## 6. Component Styling

Seluruh komponen antarmuka harus mengikuti visual identity yang konsisten.

- **Button:** Solid primary button untuk aksi utama, secondary button untuk aksi pendukung.
- **Input:** Clean input dengan border subtle dan focus state yang jelas.
- **Card:** Surface putih dengan border tipis.
- **Badge:** Minimal dan menggunakan warna sesuai status.
- **Table:** Bersih, mudah dibaca, dengan pemisah baris yang subtle.
- **Modal:** Sederhana dengan hierarki informasi yang jelas.
- **Dropdown:** Minimalist dengan interaction state konsisten.
- **Icon:** Gunakan Lucide Icons dengan ukuran dan stroke konsisten.

## 7. Interaction & Animation

Interaksi harus terasa responsif, halus, dan tidak mengganggu.

- Gunakan transisi singkat dan natural.
- Hover state harus terlihat tetapi tidak mencolok.
- Focus state harus jelas.
- Loading state harus informatif.
- Berikan feedback visual untuk setiap aksi pengguna.
- Hindari animasi dekoratif yang tidak memiliki fungsi.
- Hormati preferensi `prefers-reduced-motion`.

## 8. Responsive & Accessibility

- Desain harus konsisten pada desktop, tablet, dan mobile.
- Gunakan layout yang fleksibel dan adaptif.
- Pastikan teks mudah dibaca.
- Pertahankan kontras warna yang memadai.
- Gunakan ukuran interaksi yang nyaman untuk touchscreen.
- Jangan mengandalkan warna sebagai satu-satunya indikator informasi.

## 9. Design Restrictions

Hindari penggunaan:

- Excessive gradients.
- Glassmorphism.
- Neumorphism.
- Heavy shadows.
- Excessive animations.
- Decorative backgrounds.
- Excessive colors.
- Excessive rounded elements.
- Unnecessary visual decorations.
- Inconsistent spacing and typography.

## 10. Design Consistency

- Gunakan design tokens sebagai sumber utama styling.
- Pertahankan konsistensi warna, typography, spacing, radius, dan elevation.
- Gunakan reusable styling dan komponen yang konsisten.
- Jangan membuat variasi visual tanpa alasan fungsional.
- Hindari inkonsistensi antarbagian aplikasi.

**Final Direction:**

SiPres harus memiliki tampilan modern, minimalis, bersih, dan profesional dengan dominasi warna putih dan aksen biru. Seluruh keputusan visual harus mendukung keterbacaan, konsistensi, dan usability. Hindari desain yang terlalu ramai atau dekoratif.
