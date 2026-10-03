# M7 — Notifikasi & Reminder

**Prasyarat:** M6 selesai. Akun Resend sudah dibuat, domain terverifikasi.

## 1. Notifikasi In-App
- Ikon lonceng di header + badge jumlah belum dibaca
- Dropdown daftar notifikasi (dari tabel `notifications`), klik → detail temuan,
  otomatis `is_read = true`
- Tombol "Tandai semua sudah dibaca"

## 2. Email via Resend

API route `/api/notify` (server-side, pakai service role).

| Trigger | Penerima | Isi |
|---|---|---|
| Temuan baru ditugaskan | PIC | finding_no, area, deskripsi, due date, link |
| Pengajuan closing | Auditor pembuat temuan | perlu verifikasi |
| Closing ditolak | PIC | alasan penolakan |
| H-1 due date | PIC | pengingat |
| Overdue (hari-H) | PIC + cc supervisor PIC | eskalasi |
| Senin 08:00 WIB | Semua auditor + admin | rekap temuan open |

Isi email: bahasa Indonesia, ringkas, ada tombol link langsung ke detail temuan.
Setiap pengiriman juga dicatat ke tabel `notifications`.

## 3. Vercel Cron

`/api/cron/daily` — 07:00 WIB (00:00 UTC)
- Cari temuan due date = besok → kirim pengingat H-1
- Cari temuan due date < hari ini & status ≠ closed → kirim eskalasi overdue
- Hindari duplikat: jangan kirim ulang jenis notifikasi yang sama pada hari yang sama

`/api/cron/weekly` — Senin 08:00 WIB (Senin 01:00 UTC)
- Rekap temuan open ke auditor & admin

Lindungi kedua endpoint: cek header `Authorization: Bearer ${CRON_SECRET}`.
Tolak 401 jika tidak cocok.

`vercel.json`:
```json
{ "crons": [
  { "path": "/api/cron/daily",  "schedule": "0 0 * * *" },
  { "path": "/api/cron/weekly", "schedule": "0 1 * * 1" }
]}
```

## 4. `/pengaturan` — preferensi notifikasi
Toggle per jenis email. Simpan di tabel `profiles` (tambah kolom JSONB
`notification_prefs` — TULIS SQL-nya di `docs/schema-changes.sql`, jangan migrasi sendiri).

## Acceptance Criteria
- [ ] Assign temuan → email masuk ke PIC dalam < 5 menit
- [ ] Endpoint cron tanpa header secret → 401
- [ ] Jalankan cron dua kali di hari sama → tidak ada email ganda
- [ ] Email overdue benar-benar cc ke supervisor PIC
- [ ] Link di email langsung membuka detail temuan yang benar
