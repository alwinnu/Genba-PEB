# M5 — Dashboard Monitoring

**Prasyarat:** M4 selesai.

`/` (Beranda). Charts pakai Recharts.

## Filter Global (sticky di atas)
Periode (default bulan berjalan), Area, Kategori, PIC.

## Komponen

### 1. KPI Cards
Total Temuan | Open | In Progress | Menunggu Verifikasi | **Overdue** (angka merah) |
Closed | **Closure Rate %**

Mobile: grid 2 kolom, bisa di-scroll horizontal.

### 2. Donut chart — distribusi per kategori
Warna dari `categories.color_code`. Tampilkan jumlah + persentase.

### 3. Bar chart horizontal — temuan per area
Urut dari terbanyak.

### 4. Stacked bar — status temuan per PIC
Sembunyikan untuk role `pic`.

### 5. Line chart — trend 12 bulan
Dua garis: jumlah temuan (kiri) dan closure rate % (kanan, sumbu sekunder).

### 6. Tabel "Perlu Perhatian Segera"
Isi: temuan `is_overdue` + temuan kategori Safety yang belum `closed`.
Kolom: finding_no, area, deskripsi singkat, PIC, due date, sisa hari (negatif = terlambat).
Urut due date terdekat. Maks 10 baris + link "Lihat semua".

## Interaksi
Setiap chart bisa diklik → navigasi ke `/temuan` dengan filter yang sesuai
(contoh: klik segmen Safety → `/temuan?kategori=Safety&periode=2026-09`).

## Per Role
- `pic`: hanya data temuan miliknya, sembunyikan chart per PIC
- `viewer`: semua data, read-only

## Performa
Target load < 3 detik pada 1.000 temuan.
**Hitung agregat di sisi database** — buat Supabase RPC function atau view.
Jangan tarik semua baris lalu hitung di browser.

## Acceptance Criteria
- [ ] Angka KPI konsisten dengan hasil filter di `/temuan`
- [ ] Ganti filter periode → semua chart ikut berubah
- [ ] Klik chart membawa ke daftar terfilter yang benar
- [ ] Load < 3 detik dengan 1.000 data dummy
- [ ] Chart terbaca di layar 375px (tidak terpotong)
