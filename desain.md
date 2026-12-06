# Desain Ulang Serute (Smart Trip Planner)

Dokumen ini berisi arah desain, sistem visual, dan daftar todo untuk redesain seluruh tampilan web.

## 1. Tujuan

- Kesan profesional dan tenang, bukan template default.
- Alur perencanaan (preferensi → hasil → konfirmasi) terasa jelas dan ringan.
- Itinerary mudah dibaca per hari, dengan peta dan budget selalu terlihat konteksnya.
- Konsisten di semua halaman: pengguna biasa, auth, dan admin.

## 2. Referensi

| Referensi | Yang diambil |
|---|---|
| [Itinerary timeline, Camper & Nicholsons (Awwwards)](https://www.awwwards.com/inspiration/trip-itinerary-camper-nicholsons) | Timeline vertikal per hari, ritme tipografi yang lapang |
| [Itinerary peta, Ayana Bali (Awwwards)](https://www.awwwards.com/inspiration/map-ltinerary-ayana-bali) | Peta sebagai bagian utama, daftar hari sebagai panel |
| [Endless Worlds, Explora Journeys (Awwwards)](https://www.awwwards.com/inspiration/journey-cards-explorajourneys-endless-worlds) | Landing dengan foto besar dan kartu perjalanan |
| [Travel Cards, Wickside (Awwwards)](https://www.awwwards.com/inspiration/travel-cards-wickside-landing-page) | Kartu informasi yang rapi dengan infografis ringan |

Catatan: hasil pencarian tidak memastikan tanggal rilis setiap entri. Sebelum dipakai sebagai acuan final, buka halaman-halaman di atas dan cek ulang.

## 3. Prinsip

1. **Satu aksen per layar.** Teal untuk aksi utama, emas hanya untuk status dan highlight budget.
2. **Ruang kosong sebagai alat.** Jarak vertikal besar di landing, rapat di panel data.
3. **Data angka selalu rata kanan dan format Rupiah yang sama** (`Rp 25.000`).
4. **Gerak secukupnya.** Transisi 150–250 ms, tidak ada animasi yang menghalangi membaca.
5. **Aksesibel.** Kontras teks minimal WCAG AA, fokus terlihat, target sentuh minimal 40 px.

## 4. Sistem visual

### Warna
- Latar terang: `#fdfbf7` (sudah ada). Latar gelap: `#0f172a`.
- Brand: teal `#0f766e` (aksi utama), hover `#0d9488`.
- Aksen: emas `#f59e0b`, hanya untuk status dan budget.
- Teks: slate-900 untuk judul, slate-600 untuk isi (cek kontras di kedua tema).
- Status: hijau untuk sukses, merah untuk error (`bg-red-50 border-red-200 text-red-700`, sudah dipakai di Index dan Show).

### Tipografi
- Judul: Outfit (sudah ada), skala 40/32/24/20.
- Isi: Figtree (sudah ada), 16 px dasar, 14 px untuk meta.
- Angka budget: Outfit, `tabular-nums`.

### Bentuk dan jarak
- Radius: kartu 16 px, tombol dan input 12 px, chip 9999 px.
- Bayangan: satu level saja (`shadow-sm`), border tipis sebagai pemisah utama.
- Grid 4 px, padding kartu 20–24 px.

### Komponen dasar (satu sumber)
- Tombol: primary, secondary, ghost, danger. Ukuran tunggal 40 px dan 48 px untuk aksi utama.
- Kartu: satu komponen dengan header, body, footer opsional.
- Input dan select: label di atas, pesan error di bawah, ikon opsional di kiri.
- Chip pilihan (minat, gaya perjalanan, transportasi) dengan state terpilih yang jelas.
- Alert: `role="alert"` untuk semua error, termasuk Create dan Edit yang sekarang masih `alert()`.

## 5. Todo

### Fondasi
- [x] F1. Rapikan token warna dan tipografi di `tailwind.config.js` dan `resources/css/app.css`.
- [x] F2. Buat komponen tombol, kartu, input, chip, dan alert yang dipakai bersama.
- [x] F3. Rapikan `AuthenticatedLayout`: navigasi, avatar menu, mode gelap, responsif mobile.
- [x] F4. Rapikan `GuestLayout` untuk halaman auth.
- [x] F5. Rapikan `AdminLayout`: sidebar dan header yang konsisten dengan layout utama.

### Halaman publik dan auth
- [x] P1. Welcome: hero dengan foto besar, bagian fitur, CTA yang jelas, footer.
- [x] P2. Login, Register, ForgotPassword, ResetPassword, VerifyEmail, ConfirmPassword: satu gaya form.

### Pengguna
- [x] U1. Dashboard: ringkasan perjalanan, kartu cepat, status akun.
- [x] U2. Itinerary Index: grid kartu dengan total budget, tombol hapus yang konsisten.
- [x] U3. Itinerary Create: wizard tiga langkah dengan indikator progres yang jelas, form preferensi terstruktur.
- [x] U4. Itinerary Create, langkah Review: timeline per hari seperti referensi Camper & Nicholsons, panel budget tetap terlihat.
- [x] U5. Itinerary Show: header perjalanan, peta dan daftar hari berdampingan, panel budget, penginapan.
- [x] U6. Itinerary Edit: sama dengan Show, plus form dasar dan picker destinasi.
- [x] U7. Profile: form dengan gaya yang sama dengan auth.
- [x] U8. Chatbot: panel dan bubble pesan yang sesuai sistem warna.

### Admin
- [x] A1. Dashboard admin dan Reports: kartu statistik dan tabel.
- [x] A2. Destinations, Zones, Categories: tabel, form, dan halaman detail dengan komponen yang sama.
- [x] A3. Users: tabel dan detail.
- [x] A4. Admin Login.

### Verifikasi
- [ ] V1. Cek setiap halaman di browser pada lebar 375, 768, dan 1280 px.
- [ ] V2. Cek mode terang dan gelap.
- [ ] V3. Cek kontras teks dan fokus keyboard pada tombol dan input utama.
- [x] V4. `php artisan test` dan `pnpm run build` lulus.

## 6. Urutan kerja

1. Fondasi (F1–F5) selesai dulu, karena semua halaman bergantung padanya.
2. Halaman publik dan auth (P1–P2).
3. Pengguna (U1–U8), dimulai dari alur perencanaan (U3–U6) karena paling sering dipakai.
4. Admin (A1–A4).
5. Verifikasi (V1–V4) di setiap akhir kelompok, bukan hanya di akhir.

## 7. Di luar cakupan

- Mengubah alur bisnis, API, atau data.
- Fitur baru yang belum ada.
- Mengganti library peta atau framework.
