# M8 — PWA & Mode Offline

**Prasyarat:** M7 selesai.

Ini milestone tersulit. Kerjakan bertahap dan uji setiap tahap.

## Tahap 1 — PWA dasar
- `next-pwa` + `manifest.json`
- Nama: "e-Genba PEB", ikon 192px & 512px, theme color `#E4002B`
- Bisa di-install ke home screen Android & iOS
- Cache aset statis (stale-while-revalidate)

## Tahap 2 — Cache master data
Simpan `areas`, `machines`, `categories`, `subcategories`, daftar PIC, dan sesi aktif
ke IndexedDB saat online. Form input temuan tetap bisa diisi lengkap saat offline.
Refresh cache setiap kali aplikasi dibuka dalam kondisi online.

## Tahap 3 — Antrian offline
- Saat menyimpan temuan dalam kondisi offline: simpan data form **dan foto (sebagai Blob)**
  ke IndexedDB, bukan localStorage (localStorage tidak bisa menyimpan Blob dan terlalu kecil).
- Banner tetap di atas layar: **"3 temuan menunggu sinkronisasi"** + tombol "Sinkronkan".
- Saat koneksi kembali (`online` event): sinkronkan otomatis satu per satu, tampilkan progres.
- Jika satu item gagal, lanjut ke item berikutnya, item gagal tetap di antrian
  dengan tombol "Coba Lagi" dan pesan errornya.
- **Data TIDAK BOLEH hilang** dalam kondisi apa pun: aplikasi ditutup, HP mati,
  browser di-refresh.

## Tahap 4 — Indikator koneksi
Titik hijau/merah kecil di header: Online / Offline.

## Batasan yang Diterima
Yang berfungsi offline hanya **input temuan baru**. Dashboard, laporan, export,
dan update progress tetap butuh koneksi — tampilkan pesan jelas, jangan layar kosong.

## Acceptance Criteria
- [ ] Bisa di-install ke home screen dan terbuka tanpa address bar
- [ ] Matikan data seluler → input 2 temuan dengan foto → nyalakan → keduanya tersinkron
- [ ] Tutup paksa aplikasi saat ada antrian → buka lagi → antrian masih ada
- [ ] Foto hasil sinkronisasi offline muncul benar di detail temuan
- [ ] Halaman yang butuh koneksi menampilkan pesan, bukan error/blank
