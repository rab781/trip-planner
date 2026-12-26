# Desain Serute, tahap 2: lembar rute

Tahap 1 (token, komponen, semua halaman) sudah selesai dan ter-merge. Hasilnya rapi tetapi masih terlihat seperti template: tema gelap dengan aksen teal, empat kartu fitur yang sama, nama kota yang berganti-ganti di judul, dan klaim yang tidak sesuai data. Tahap 2 mengganti identitas visualnya.

Skill yang dipakai: `frontend-design` (arah visual dan tipografi) dan `build-awwwards-quality-sites` (hero, gerak, aset jujur). Kriteria "kualitas Awwwards" di sini hanya ukuran mutu, bukan klaim penghargaan.

## 1. Masalah yang ditemukan di versi sekarang

- Halaman utama menyebut Surabaya, Yogyakarta, Medan, dan "ribuan traveler". Data aplikasi hanya berisi 26 destinasi di Bandung dan sekitarnya. Klaim yang tidak benar merusak rasa percaya.
- Hanya 6 dari 26 destinasi punya file foto. Sisanya menunjuk ke file yang tidak ada.
- Foto yang ada berformat PNG berukuran sekitar 1 MB per gambar.
- Empat kartu fitur identik, ikon di kotak, bayangan sama di semua kartu, efek `hover-lift`, `glow`, dan gradien animasi.
- Font Outfit dimuat dari Google Fonts lewat CSS, Figtree dari Bunny Fonts lewat Blade. Dua jalur untuk satu sistem huruf.

## 2. Ide visual

Itinerary adalah lembar rute: kolom jam, nama tempat, durasi, harga. Itu hal paling khas dari produk ini, jadi itulah yang ditampilkan di hero, bukan ilustrasi atau gradien. Suasananya diambil dari Bandung dataran tinggi: kabut pagi, kebun teh, kawah belerang.

Satu hal yang dibuat berani: lembar rute berukuran besar yang menimpa foto kawah, dengan garis rute yang tergambar saat halaman dibuka. Elemen lain dibuat tenang.

## 3. Sistem visual

### Warna (terang)
| Nama | Hex | Pakai untuk |
|---|---|---|
| Kabut | `#EEF2EC` | Latar halaman |
| Kertas | `#FBFCF8` | Permukaan: kartu, lembar rute, input |
| Tinta hutan | `#14251F` | Judul dan teks utama |
| Hijau teh | `#1F5A43` | Aksi utama |
| Belerang | `#E2B93B` | Penanda: total biaya, pilihan aktif |
| Garis | tinta 14% | Pemisah |

Teks isi: `#44534C` (kontras 7,5:1 di Kabut).

### Warna (gelap)
Latar `#0E1A16`, permukaan `#15251F`, judul `#EAF0EA`, aksi `#8FD1A9` dengan teks gelap, belerang tetap `#E2B93B`.

### Huruf
- Judul: Bricolage Grotesque (600), rapat, ukuran besar. Lebar dan bobot dipakai sebagai karakter, bukan hiasan.
- Isi: Instrument Sans (400/500/600), 16 px, angka `tabular-nums`.
- Skala: 56/40/28/20 untuk judul, 16 dan 14 untuk isi. Panjang baris di bawah 70 karakter.
- Tidak memakai huruf kapital semua untuk label, tidak ada satu kata beraksen di judul.

### Bentuk
- Radius bertingkat sesuai peran: foto 6 px, kontrol 8 px, kartu 10 px, chip penuh. Bukan satu radius untuk semuanya.
- Tanpa bayangan di kartu. Pemisah memakai garis tipis. Satu-satunya bayangan: lembar rute di atas foto, karena memang melayang.
- Tanpa gradien dekoratif, tanpa efek glow, tanpa hover yang mengangkat kartu.

## 4. Halaman utama

```
[Serute]                                      [Masuk] [Susun rencana]

Dua hari di Bandung,            ┌───────────────┐
sudah tersusun rapi.            │  foto kawah   │
                                │ ┌───────────┐ │
Pilih minat, hari, dan budget.  │ │lembar rute│ │
[Susun rencana saya]            │ └───────────┘ │
Lihat contoh rencana            └───────────────┘

Cara kerja  (3 langkah, garis rute menghubungkan titik)
Isi rencana  ·  Periksa dan ubah  ·  Simpan dan bagikan

Isi satu rencana  (daftar baris bergaris, kanan: tabel biaya contoh)

Indeks tempat  (26 destinasi per zona, nama + durasi, data asli)

Penutup + tombol
Footer
```

Rata kiri di seluruh halaman. Angka nomor hanya dipakai di "Cara kerja" karena itu memang urutan.

## 5. Gerak

- GSAP, hanya di halaman utama, dimuat terpisah agar halaman lain tidak membayarnya.
- Satu rangkaian pembuka: judul muncul per kata, lembar rute masuk, baris jadwal muncul berurutan, garis rute tergambar.
- Satu gerak yang terhubung ke scroll: garis di "Cara kerja" tergambar mengikuti gulir.
- Tidak ada mesin smooth-scroll (Lenis atau Locomotive). Aplikasi ini alat kerja: gulir bawaan menjaga tautan anchor, pencarian di halaman, dan kenyamanan. Mesin itu hanya menambah dekorasi.
- Three.js tidak dipakai. Tidak ada fungsi yang memerlukan ruang 3D, dan biayanya terasa di layanan gratis.
- `prefers-reduced-motion: reduce`: keadaan akhir langsung ditampilkan, tanpa animasi.
- Tanpa JavaScript, seluruh konten tetap terbaca (judul tidak dipecah di HTML awal, hanya diberi kelas saat JS aktif).

## 6. Aset dan asal-usulnya

| Aset | Sumber | Catatan |
|---|---|---|
| Foto Kawah Putih, kebun teh | File di repo (`public/images/destinations`) | Asal pembuatan tidak tercatat. Disarankan diganti foto berlisensi sendiri. Dikonversi ke JPEG ringan. |
| Ikon antarmuka | Sudah ada (`TravelIcons`) | Tidak ada logo pihak ketiga, tidak ada testimoni, tidak ada foto orang. |
| Data contoh di lembar rute | Data seeder (harga tiket lokal hari kerja) | Diberi label "Contoh". |

Destinasi tanpa foto memakai blok warna zona dengan nama tempat, bukan gambar rusak.

## 7. Urutan kerja

- [x] D1. Token warna, huruf, radius, dan hapus utilitas dekoratif (`tailwind.config.js`, `app.css`, `app.blade.php`)
- [x] D2. Komponen dasar menyesuaikan (Button, Card, Chip, Input, Alert)
- [x] D3. Halaman utama: hero, lembar rute, cara kerja, isi rencana, indeks tempat, penutup
- [x] D4. Navigasi dan layout (pengguna, tamu, admin)
- [x] D5. Dashboard, daftar rencana, buat rencana, detail rencana
- [x] D6. Pemeriksaan di browser (terang, gelap, mobile), build, test

## 8. Catatan setelah pengerjaan

- Dipakai di halaman setelah login: token warna, huruf, radius, wordmark, dan komponen bersama. Susunan halaman dashboard, buat rencana, dan detail rencana tidak diubah, hanya identitas visualnya.
- Ilustrasi SVG buatan model (kosong, memuat, sukses, hero) dihapus, diganti `RouteMark` dan teks. Sebutan "AI" untuk penyusun rute dan pencari pengganti diganti, karena keduanya memakai algoritma biasa.
- Belum dikerjakan: foto untuk 20 destinasi yang belum punya gambar (perlu foto berlisensi atau buatan sendiri), dan penyempurnaan halaman admin di luar token.
- Belum diperiksa di perangkat sungguhan: tampilan di ponsel nyata dan perilaku saat `prefers-reduced-motion` aktif (jalurnya sudah ada di kode, tetapi belum diuji langsung).

## 9. Referensi

Dipakai hanya untuk ritme, hierarki, dan cara menampilkan jadwal. Tidak ada aset, teks, atau identitas yang disalin.

| Referensi | Yang diambil |
|---|---|
| [Hedwig: Curated Travel (Awwwards, Honorable Mention)](https://www.awwwards.com/sites/hedwig-curated-travel) | Perjalanan dikemas editorial: foto besar, teks tenang |
| [Here & Away (Awwwards, Honorable Mention)](https://www.awwwards.com/sites/here-away) | Daftar pilihan yang jelas, bukan grid kartu seragam |
| [Itinerary timeline, Camper & Nicholsons](https://www.awwwards.com/inspiration/trip-itinerary-camper-nicholsons) | Timeline per hari |
| [Itinerary peta, Ayana Bali](https://www.awwwards.com/inspiration/map-ltinerary-ayana-bali) | Peta sebagai bagian utama |

Hasil pencarian tidak memuat tanggal rilis yang bisa diverifikasi untuk semua entri. Halaman-halaman ini belum dibuka satu per satu.
