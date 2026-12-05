# Trip Planner Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membuat web perencanaan perjalanan (`rab781/trip-planner`) berjalan utuh: test hijau, keamanan terbaru, semua alur utama (buat, lihat, edit, hapus itinerary, tiket, penginapan) berfungsi, dan panel admin tidak error.

**Architecture:** Laravel 12 sebagai API + Inertia, React 18 di frontend, SQLite. Pekerjaan dibagi per fase yang masing-masing menghasilkan perubahan yang bisa diuji sendiri. Fase 0 wajib selesai dulu karena tanpa PHP tidak ada test yang bisa dijalankan.

**Tech Stack:** PHP 8.3.37+ / 8.4.28+, Composer 2, Laravel 12.74+, Sanctum 4, Inertia 2, React 18, Vite 7, Tailwind 3, Leaflet, SQLite, PHPUnit 11.

**Spec:** Tidak ada dokumen spec terpisah. Sumber kebenaran: [README.md](../../../README.md), [openapi.yml](../../../openapi.yml), dan migrasi di `database/migrations/`.

## Global Constraints

- PHP minimal 8.3.37 (atau 8.4.28+). Sumber: rilis keamanan PHP 19 November 2026.
- `laravel/framework` minimal 12.74.0. Sumber: advisory Laravel Desember 2026.
- Frontend hanya memakai `pnpm` (sesuai README). Catatan: `composer.json` script `dev`/`setup` masih memanggil `npm`, lihat Task 7.
- Setiap commit diakhiri `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>` (ketentuan attribution sesi ini).
- Setiap PR diakhiri `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Jangan commit `.jules/palette.md` (artefak konflik nama `.Jules` vs `.jules` di Windows). Lihat Task 2.

## Review Focus

1. **Itinerary dengan 0 atau 1 destinasi.** `sortByNearestNeighbor` dan `distributeToDays` harus tetap berjalan; hasilnya kosong atau satu item tanpa error.
2. **Destinasi tanpa koordinat (`latitude`/`longitude` null).** Perhitungan jarak tidak boleh menghasilkan nol diam-diam atau error 500; minimal dilewati dengan jelas.
3. **`end_date` sebelum `start_date` dan jumlah pax 0.** Validasi API harus menolak; `total_days` tidak boleh negatif.
4. **Destinasi dihapus admin saat sudah dipakai itinerary.** Itinerary harus tetap terbuka (item ikut terhapus lewat cascade) dan tidak 500.
5. **Chatbot tidak tersedia (token Chutes kosong, timeout).** Pengguna mendapat pesan yang bisa dipahami, bukan halaman error.

Setiap butir di atas dipasangkan dengan test di task pemiliknya (lihat Task 3, Task 5, dan Task 6).

---

## Analisis Singkat (dasar roadmap)

| Area | Kondisi sekarang | Dampak |
|---|---|---|
| Lingkungan | PHP, Composer belum terpasang di mesin ini | Test dan aplikasi belum pernah dijalankan |
| Keamanan | Laravel 12.46.0, PHP belum ditambal | Beberapa CVE Laravel dan PHP berlaku untuk project ini |
| Bug data | Sudah diperbaiki di `e0b89a1` (PR #363) | Belum diverifikasi dengan test |
| Laporan admin | `Admin/Reports` memanggil `Destination::itineraries()` dan `Itinerary.destination_id`, keduanya tidak ada | Halaman laporan kemungkinan error |
| Fitur | Hapus item di Show hanya di UI (ada `TODO`); tidak ada API hapus item; tiket dan penginapan belum bisa disimpan | Itinerary belum bisa diedit tuntas |
| Test | Hanya test Zone API, auth, profil, dan jarak/transport | Budget, generate, cache, dan admin belum dites |
| Rate limit chatbot | Kunci per IP tanpa trusted proxy | IP bisa dipalsukan (CVE-2026-142635) |
| Kode mati | `return` lebih awal di `Api/ItineraryController::index` dan `Admin/DashboardController::stats` | Membingungkan, tidak berbahaya |
| Artefak | `app/Http/Controllers/Api/ItineraryController.php.orig` ikut di repo | Membingungkan |

---

## Fase 0: Lingkungan kerja

### Task 1: Pasang PHP, Composer, dan jalankan test baseline

**Files:**
- Modify: `.env` (dibuat dari `.env.example`, tidak di-commit)

**Interfaces:**
- Consumes: —
- Produces: aplikasi dan test bisa dijalankan dengan `php artisan test`

- [ ] **Step 1: Pasang PHP 8.3.37+ dan Composer 2** lewat Laravel Herd atau Laragon. Verifikasi: `php -v` menampilkan 8.3.37 atau lebih baru.
- [ ] **Step 2: Pasang dependensi dan siapkan environment**

```powershell
composer install
```

```powershell
copy .env.example .env
```

```powershell
php artisan key:generate
```

```powershell
pnpm install
```

- [ ] **Step 3: Siapkan database SQLite dan migrasi**

```powershell
type nul > database\database.sqlite
```

```powershell
php artisan migrate --force
```

Expected: semua migrasi `DONE`, tanpa error.

- [ ] **Step 4: Jalankan test baseline (sebelum perubahan lain)**

Run: `php artisan test`
Expected: catat jumlah test yang lulus dan gagal. Hasil ini menjadi acuan; setiap kegagalan yang sudah ada dicatat di PR, bukan diperbaiki diam-diam.

- [ ] **Step 5: Jalankan build frontend**

Run: `pnpm run build`
Expected: `✓ built`, tanpa error.

---

## Fase 1: Keamanan

### Task 2: Naikkan Laravel dan dependensi ke versi yang sudah ditambal

**Files:**
- Modify: `composer.json`, `composer.lock`
- Delete: `app/Http/Controllers/Api/ItineraryController.php.orig`
- Modify: `.gitignore` (tambahkan `*.orig`)

**Interfaces:**
- Consumes: Task 1
- Produces: `laravel/framework` ≥ 12.74.0

- [ ] **Step 1: Update paket** (naik ke 12.74+, bukan ke 13 karena itu major baru)

Run: `composer update laravel/framework laravel/sanctum inertiajs/inertia-laravel --with-all-dependencies`
Expected: `laravel/framework` ≥ 12.74.0 di `composer.lock`.

- [ ] **Step 2: Jalankan test penuh.** Run: `php artisan test`. Expected: hasil sama dengan baseline Task 1 (atau lebih baik). Kegagalan baru harus diperbaiki sebelum lanjut.
- [ ] **Step 3: Hapus file `.orig`** dan pastikan tidak lagi terlacak: `git rm app/Http/Controllers/Api/ItineraryController.php.orig`.
- [ ] **Step 4: Commit**

```bash
git add composer.json composer.lock .gitignore
git rm -q app/Http/Controllers/Api/ItineraryController.php.orig
git commit -m "chore: upgrade laravel/framework to 12.74+ for security advisories" -m "Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>"
```

### Task 3: Rate limit chatbot tidak bisa diakali lewat IP palsu

**Files:**
- Modify: `bootstrap/app.php` (blok `withMiddleware`)
- Test: `tests/Feature/ChatbotRateLimitTest.php` (baru)

**Interfaces:**
- Consumes: Task 2
- Produces: `ChatbotRateLimit` memakai IP yang sudah dipercaya dari proxy

- [ ] **Step 1: Tulis test yang gagal.** Kirim 11 request ke `/api/chat` dengan header `X-Forwarded-For` yang berbeda-beda dari IP yang sama. Expected: request ke-11 tetap `429`.
- [ ] **Step 2: Jalankan test, pastikan gagal.** Run: `php artisan test --filter=ChatbotRateLimitTest`.
- [ ] **Step 3: Atur trusted proxy** di `bootstrap/app.php` sesuai hosting (default: `$middleware->trustProxies(at: '*')` hanya jika berada di belakang load balancer yang dikontrol; selain itu biarkan kosong).
- [ ] **Step 4: Jalankan test, pastikan lulus.** Run: `php artisan test --filter=ChatbotRateLimitTest`.
- [ ] **Step 5: Commit** dengan pesan `fix: stop chatbot rate limit from trusting spoofed forwarded IPs`.

---

## Fase 2: Kebenaran data dan kode

### Task 4: Perbaiki halaman laporan admin

**Files:**
- Modify: `app/Http/Controllers/Admin/DashboardController.php:28-40` (metode `reports`)
- Modify: `resources/js/Pages/Admin/Reports.jsx` (sesuaikan nama field)
- Test: `tests/Feature/Admin/ReportsTest.php` (baru)

**Interfaces:**
- Consumes: Task 2
- Produces: `GET /admin/reports` mengembalikan halaman Inertia tanpa error, dengan `data.popular_destinations` berisi destinasi yang paling sering dipakai

- [ ] **Step 1: Tulis test yang gagal.** Login sebagai admin, `GET /admin/reports` harus `200`. Saat ini diperkirakan `500`.
- [ ] **Step 2: Jalankan test, pastikan gagal.**
- [ ] **Step 3: Ganti sumber data.** Popularitas destinasi dihitung dari `itinerary_items` (`destination_id` ada di sana), bukan dari `Itinerary`. Tambahkan relasi `itineraryItems()` di `Destination` untuk `withCount`.
- [ ] **Step 4: Jalankan test, pastikan lulus.**
- [ ] **Step 5: Commit.**

### Task 5: Bersihkan kode mati dan kontrak API

**Files:**
- Modify: `app/Http/Controllers/Api/ItineraryController.php:17-45` (`index`)
- Modify: `app/Http/Controllers/Admin/DashboardController.php:44-68` (`stats`)

**Interfaces:**
- Consumes: Task 4
- Produces: respons `index` dan `stats` tanpa blok yang tidak pernah jalan

- [ ] **Step 1: Hapus blok setelah `return` yang tidak pernah tercapai** di kedua metode.
- [ ] **Step 2: Tambahkan test** `GET /api/itineraries` untuk user yang belum punya itinerary: harus `200` dengan `data: []`. Keputusan: kembalikan `200` kosong (bukan 404), karena halaman Dashboard membacanya sebagai daftar.
- [ ] **Step 3: Jalankan `php artisan test`.** Expected: lulus.
- [ ] **Step 4: Commit.**

---

## Fase 3: Test untuk fungsi inti

### Task 6: Test budget, data referensi, dan review focus

**Files:**
- Test: `tests/Unit/BudgetCalculationTest.php` (baru)
- Test: `tests/Feature/ReferenceCacheTest.php` (baru)
- Test: `tests/Feature/Api/ItineraryGenerateTest.php` (baru)

**Interfaces:**
- Consumes: Task 5
- Produces: test yang mengunci perbaikan `e0b89a1` dan butir Review Focus 1–5

- [ ] **Step 1: Test budget.** Itinerary dengan 1 item dan 1 `itinerary_item_details` `sub_total` 30000 → `ticket_cost` = 30000, `total_budget` = transport + tiket + penginapan + makan. (Review focus 3: `total_days` tidak negatif.)
- [ ] **Step 2: Test cache.** Ubah `Destination` → `Cache::has(ItineraryController::REFERENCE_CACHE_KEY)` harus `false`. (Review focus 4: destinasi dihapus, `GET /itineraries/{id}` tetap `200`.)
- [ ] **Step 3: Test generate.** `POST /api/itineraries/generate` dengan 0 destinasi → `4xx` terkontrol; dengan 1 destinasi → `200`. (Review focus 1.)
- [ ] **Step 4: Test jarak.** Destinasi tanpa koordinat → jarak tidak `NaN`, dan tidak melempar error. (Review focus 2.)
- [ ] **Step 5: Test validasi.** `end_date` < `start_date` dan `total_pax_count` = 0 → `422`. (Review focus 3.)
- [ ] **Step 6: Jalankan `php artisan test`.** Expected: semua lulus.
- [ ] **Step 7: Commit** per kelompok test.

---

## Fase 4: Melengkapi fitur itinerary

Untuk setiap task UI di fase ini, jalankan alur skill `ui-consistency` (`finding-patterns` → `planning` → `implementing` → `verifying`) sebelum menulis kode.

### Task 7: Hapus item dari itinerary (API dan UI)

**Files:**
- Modify: `routes/api.php` (tambahkan `DELETE /api/itinerary-items/{id}`)
- Modify: `app/Http/Controllers/Api/ItineraryController.php` (metode baru `destroyItem`)
- Modify: `resources/js/Pages/Itinerary/Show.jsx:121-133` (ganti `TODO` dengan panggilan API)
- Modify: `openapi.yml` (dokumentasikan endpoint)
- Test: `tests/Feature/Api/ItineraryItemDeleteTest.php` (baru)

**Interfaces:**
- Consumes: Task 6
- Produces: `DELETE /api/itinerary-items/{id}` → `200` dengan `message`; hanya pemilik itinerary yang bisa menghapus (`404` untuk milik orang lain)

- [ ] **Step 1: Test yang gagal:** user A tidak bisa menghapus item milik user B (`404`); user A bisa menghapus miliknya (`200`) dan urutan `sequence_order` item sisanya dihitung ulang.
- [ ] **Step 2: Jalankan test, pastikan gagal.**
- [ ] **Step 3: Implementasi endpoint** dan hitung ulang jarak dan biaya transport hari itu lewat `ItineraryService::recalculateAfterReorder`.
- [ ] **Step 4: Ganti `TODO` di `Show.jsx`** dengan `fetch` ke endpoint baru. Jika gagal, kembalikan item ke daftar (rollback optimistic update), jangan hanya tampilkan error.
- [ ] **Step 5: Jalankan test dan `pnpm run build`.** Expected: lulus dan build sukses.
- [ ] **Step 6: Commit.**

### Task 8: Hapus itinerary dari UI

**Files:**
- Modify: `resources/js/Pages/Itinerary/Index.jsx` dan/atau `Show.jsx` (tombol hapus dengan konfirmasi)
- Test: `tests/Feature/Api/ItineraryDeleteTest.php` (baru)

**Interfaces:**
- Consumes: Task 7
- Produces: tombol hapus yang memanggil `DELETE /api/itineraries/{id}` yang sudah ada

- [ ] **Step 1: Tulis test** untuk `DELETE /api/itineraries/{id}` (pemilik `200`, bukan pemilik `404`).
- [ ] **Step 2: Tambahkan tombol** dengan dialog konfirmasi, mengikuti pola tombol yang sudah ada di halaman Index.
- [ ] **Step 3: Jalankan test dan build.**
- [ ] **Step 4: Commit.**

### Task 9: Simpan tiket per destinasi

**Files:**
- Modify: `app/Http/Controllers/Api/ItineraryController.php` (`store` dan `syncItems`: terima `ticket_variant_ids` per item)
- Modify: `app/Services/ItineraryService.php` (hitung `sub_total` = `price` × `quantity`)
- Modify: `resources/js/Pages/Itinerary/Create.jsx` dan `Edit.jsx` (pilih varian tiket)
- Test: `tests/Feature/Api/ItineraryTicketTest.php` (baru)

**Interfaces:**
- Consumes: Task 6
- Produces: `itinerary_item_details` terisi, sehingga `ticket_cost` di budget tidak lagi selalu Rp0

- [ ] **Step 1: Test:** menyimpan itinerary dengan tiket `Weekday - Lokal` (30000) × 2 → `sub_total` = 60000 dan `ticket_cost` = 60000.
- [ ] **Step 2: Implementasi** di backend dulu, lalu UI.
- [ ] **Step 3: Test, build, commit.**

### Task 10: Penginapan (lodging)

**Files:**
- Create: `app/Http/Controllers/Api/LodgingController.php`
- Modify: `routes/api.php` (CRUD di bawah `/api/itineraries/{id}/lodgings`)
- Modify: `resources/js/Pages/Itinerary/Edit.jsx` (form penginapan)
- Test: `tests/Feature/Api/LodgingTest.php` (baru)

**Interfaces:**
- Consumes: Task 9
- Produces: `total_cost` = `cost_per_night` × jumlah malam (`check_out_date` − `check_in_date`), dibaca oleh `calculateBudgetBreakdown`

- [ ] **Step 1: Test:** menyimpan penginapan 3 malam × 500000 → `total_cost` = 1500000 dan masuk ke `lodging_cost`.
- [ ] **Step 2: Implementasi CRUD**, hanya untuk pemilik itinerary.
- [ ] **Step 3: Test, build, commit.**

---

## Fase 5: Admin

### Task 11: Verifikasi seluruh halaman admin

**Files:**
- Test: `tests/Feature/Admin/AdminPagesTest.php` (baru)

**Interfaces:**
- Consumes: Task 4
- Produces: setiap halaman admin (`destinations`, `categories`, `zones`, `users`, `reports`, `dashboard`) bisa dibuka admin dan ditolak untuk user biasa

- [ ] **Step 1: Test** untuk setiap rute admin: admin `200`, user biasa diarahkan ke dashboard, tamu diarahkan ke login admin.
- [ ] **Step 2: Jalankan dan perbaiki** setiap error yang muncul (perkiraan: halaman `Users/Show` dan `Destinations/Show`).
- [ ] **Step 3: Commit.**

---

## Fase 6: Chatbot

### Task 12: Chatbot gagal dengan pesan yang jelas

**Files:**
- Modify: `app/Http/Controllers/ChatController.php` (`sendMessage` dan `sendMessageStream`)
- Test: `tests/Feature/ChatControllerTest.php` (baru, dengan `Http::fake`)

**Interfaces:**
- Consumes: Task 3
- Produces: saat `CHUTES_API_TOKEN` kosong atau layanan timeout, respons JSON `503` dengan `message` berbahasa Indonesia, bukan halaman error

- [ ] **Step 1: Test:** token kosong → `503` dengan `message`; `Http::fake` mengembalikan 500 → `503`.
- [ ] **Step 2: Implementasi** cek token dan blok `try/catch`.
- [ ] **Step 3: Test, commit.**

---

## Fase 7: Dokumentasi dan rilis

### Task 13: Samakan dokumentasi dengan kode

**Files:**
- Modify: `README.md` (perintah `pnpm`, daftar endpoint, catatan SSL)
- Modify: `composer.json` (script `setup` dan `dev` memakai `pnpm`, bukan `npm`)
- Modify: `openapi.yml` (pastikan setiap endpoint di `routes/api.php` terdokumentasi, termasuk yang ditambahkan Task 7–10)

**Interfaces:**
- Consumes: Task 7–10
- Produces: dokumen yang cocok dengan kode

- [ ] **Step 1: Cocokkan** daftar rute (`php artisan route:list --path=api`) dengan `openapi.yml`.
- [ ] **Step 2: Perbaiki** script di `composer.json` dan contoh di README.
- [ ] **Step 3: Validasi YAML** dan commit.

### Task 14: Checklist rilis

**Files:**
- Create: `docs/RELEASE_CHECKLIST.md`

**Interfaces:**
- Consumes: semua task di atas
- Produces: daftar yang bisa diikuti sebelum deploy

- [ ] **Step 1: Tulis checklist:** `APP_DEBUG=false`, `APP_URL` HTTPS, `CHUTES_API_TOKEN` diisi, `php artisan config:cache` dan `route:cache` berjalan tanpa error, `php artisan test` hijau, `pnpm run build` sukses, PHP dan Laravel sudah di versi aman.
- [ ] **Step 2: Commit.**

---

## Urutan dan ketergantungan

1. Task 1 (wajib pertama, tanpa ini tidak ada yang bisa diuji)
2. Task 2 → Task 3 (keamanan dulu)
3. Task 4 → Task 5 (perbaikan kode)
4. Task 6 (test inti)
5. Task 7 → Task 8, Task 9 → Task 10 (fitur; Task 8 dan Task 9 bisa paralel setelah Task 7)
6. Task 11 (admin), Task 12 (chatbot) bisa dikerjakan kapan saja setelah dependensinya
7. Task 13 → Task 14 (dokumentasi dan rilis, terakhir)

## Self-Review

1. **Cakupan:** setiap bagian analisis punya task: lingkungan (1), keamanan (2–3), data dan kode (4–5), test (6), fitur (7–10), admin (11), chatbot (12), dokumen dan rilis (13–14). Ya.
2. **Setiap langkah bisa dilakukan:** nilai dan nama diambil dari kode yang sudah dibaca (`REFERENCE_CACHE_KEY`, `sub_total`, `recalculateAfterReorder`, `ChatbotRateLimit`).
3. **Konsistensi nama:** `REFERENCE_CACHE_KEY`, `destroyItem`, `LodgingController` dipakai sama di task pembuat dan pemakainya.
4. **Review Focus:** lima butir sudah dipasangkan ke task pemilik (Task 6 langkah 1–5).
5. **Proporsi:** dokumen ini roadmap, bukan kode; tidak ada blok kode implementasi.

**Catatan verifikasi:** Angka versi Laravel 12.74 dan PHP 8.3.37 berasal dari pencarian web sebelumnya dan belum dicek ke sumber resmi. Cek sebelum Task 2 dan Task 1 selesai.
