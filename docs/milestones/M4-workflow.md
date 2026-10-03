# M4 — Daftar, Detail & Workflow Tindak Lanjut

**Prasyarat:** M3 selesai, sudah ada data temuan.

## 1. `/temuan` — Daftar

**Mobile:** card list. **Desktop:** tabel.
Isi: thumbnail foto, `finding_no`, area + mesin, badge kategori (warna `color_code`),
potongan deskripsi, PIC, due date, badge status.

Badge status: open=biru, in_progress=kuning, waiting_verification=ungu, closed=hijau.
Jika `is_overdue` → badge merah **OVERDUE** tambahan.

Filter: sesi/periode, area, kategori, status, PIC, toggle "hanya overdue".
Search: `description` dan `finding_no`.
Urutan default: overdue dulu → due date terdekat.
Pagination atau infinite scroll, 20 per halaman.

**Baca dari view `v_findings`**, bukan tabel `findings`.

## 2. `/tugas-saya` — khusus role `pic`
Sama seperti di atas, otomatis `pic_id = user login` dan status ≠ `closed`.
Tampilkan counter di atas: "3 tugas aktif, 1 terlambat".

## 3. `/temuan/[id]` — Detail

- Semua informasi temuan + badge status + sisa hari due date
- Galeri foto **Before** dan **After** terpisah, klik untuk lightbox
- Timeline `activity_logs`: siapa, kapan, aksi, catatan
- Tombol aksi menyesuaikan role & status (di bawah)

### Aksi untuk role `pic` (hanya temuan miliknya)

**Update Progress** (status `open` / `in_progress`):
- Form: `root_cause`, `countermeasure`, `progress_pct` (slider 0–100)
- Simpan → status jadi `in_progress`, log action `progress_update`

**Ajukan Closing:**
- Syarat: minimal 1 foto `after` sudah diunggah DAN `countermeasure` terisi
- Jika belum terpenuhi, tombol disabled + teks alasan di bawahnya
- Simpan → status `waiting_verification`, log action `closing_submitted`

### Aksi untuk role `auditor` / `admin`

Status `waiting_verification`:
- **Setujui** → status `closed`, `closed_at = now()`, `verified_by = user`
- **Tolak** → dialog wajib isi `reject_reason` + opsi perpanjang due date.
  Status kembali `in_progress`. Log action `closing_rejected`.

Kapan saja:
- Ubah PIC (log `pic_changed`)
- Ubah due date (log `due_date_changed`, wajib isi alasan)

## Aturan Mutlak
Role `pic` **tidak boleh** mengubah status menjadi `closed`. Cegah di UI DAN
pastikan RLS/logika server menolaknya.

## Acceptance Criteria
- [ ] Login sebagai PIC → `/temuan` hanya menampilkan temuan miliknya
- [ ] PIC tidak menemukan cara apa pun untuk menutup temuan sendiri
- [ ] Ajukan closing tanpa foto after → tombol disabled dengan keterangan
- [ ] Tolak closing → status kembali `in_progress`, alasan muncul di timeline
- [ ] Filter dan search bisa dikombinasikan
- [ ] Badge OVERDUE muncul otomatis untuk temuan lewat due date
