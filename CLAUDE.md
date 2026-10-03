# CLAUDE.md — e-Genba PEB

Konteks permanen untuk Claude Code. Baca file ini di awal setiap sesi.

---

## 1. Apa Ini

Aplikasi web internal untuk mengelola temuan genba bulanan yang dilakukan pimpinan
kerja 4-up Divisi Process Engineering B (PEB) di plant machining PT Astra Honda Motor.

Alur bisnis: auditor keliling line → foto temuan pakai HP → isi detail + tunjuk PIC →
PIC perbaiki + upload foto bukti → auditor verifikasi → laporan bulanan auto-generate.

Pengguna: ~10 auditor (4-up) + ~20 PIC line + beberapa viewer management.
Perangkat utama: **smartphone di lantai produksi**, sinyal sering buruk.

PRD lengkap: `docs/PRD.md`. Skema database: `docs/schema.sql`.

---

## 2. Stack (JANGAN diganti tanpa diminta)

| Layer | Teknologi |
|---|---|
| Framework | Next.js 14 App Router + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |
| Database | Supabase PostgreSQL (+ pgvector) |
| Auth | Supabase Auth (email + password) |
| Storage | Supabase Storage, bucket `finding-photos` (private) |
| Email | Resend |
| Excel | exceljs |
| PDF | @react-pdf/renderer |
| PWA | next-pwa |
| Hosting | Vercel, region sin1 (Singapore) |

---

## 3. Aturan Keras

1. **Perubahan skema database hanya lewat MCP Supabase, dan hanya setelah saya
   setujui secara eksplisit.** Kalau butuh kolom/tabel baru: tulis SQL-nya di
   `docs/schema-changes.sql`, jelaskan ke saya, tunggu izin, baru jalankan via
   `apply_migration`. Jangan pernah mengubah skema dari kode aplikasi. Setelah
   skema berubah, jalankan security advisor dan regenerate
   `lib/supabase/database.types.ts`. Project: `sgcyktmtqhvapycjdizo` (Singapore).
2. **JANGAN memakai `SUPABASE_SERVICE_ROLE_KEY` di komponen client.** Server-side saja
   (API route / server action).
3. **JANGAN menonaktifkan atau melewati RLS.** Kalau query gagal karena RLS,
   perbaiki policy-nya, jangan pakai service role sebagai jalan pintas.
4. **Bahasa antarmuka: Bahasa Indonesia.** Termasuk pesan error dan validasi.
   Nama variabel, tabel, dan komentar kode: Bahasa Inggris.
5. **Kerjakan hanya scope milestone yang saya sebut.** Jangan refactor atau menyentuh
   file di luar scope. Kalau menemukan masalah di luar scope, laporkan, jangan perbaiki.
6. **JANGAN hardcode master data** (area, kategori, mesin, SLA). Semua dari database.
7. Setiap perubahan status temuan WAJIB tercatat di `activity_logs`.
8. Jangan tambah dependency baru tanpa alasan yang Anda sebutkan dulu.

---

## 4. Skema Database (ringkas)

```
profiles(id uuid PK → auth.users, email, full_name, role, department,
         supervisor_id, is_active)
areas(id, name, plant, is_active)
machines(id, area_id FK, code, name, qr_token, is_active)
categories(id, name, sla_days, color_code, sort_order)
subcategories(id, category_id FK, name)
genba_sessions(id, title, execution_date, period 'YYYY-MM', status, created_by)
findings(id, finding_no, session_id, area_id, machine_id, machine_text,
         category_id, subcategory_id, description, improvement_focus, risk_level,
         reported_by, pic_id, due_date, status, ai_assisted, repeat_of_id,
         root_cause, countermeasure, progress_pct, reject_reason, closed_at,
         verified_by, description_embedding, created_at, updated_at)
finding_photos(id, finding_id FK, storage_path, photo_type, uploaded_by)
activity_logs(id, finding_id FK, user_id, action, status_from, status_to, note)
notifications(id, user_id, finding_id, type, title, body, channel, is_read)
```

**View `v_findings`** = tabel findings + `is_overdue` (boolean) + `days_to_close` (int).
**Selalu pakai `v_findings` untuk membaca**, bukan `findings` langsung.

**Enum:**
- `role`: admin | auditor | pic | viewer
- `status`: open | in_progress | waiting_verification | closed
- `risk_level`: high | medium | low
- `photo_type`: before | after
- `session_status`: draft | active | completed

**Otomatis dari database (jangan diisi dari kode):**
- `finding_no` — format `GNB-YYMM-NNN`
- `due_date` — jika null, diisi `current_date + categories.sla_days`
- `updated_at`
- log perubahan status

---

## 5. Hak Akses per Role

| Aksi | admin | auditor | pic | viewer |
|---|---|---|---|---|
| Buat temuan | ✓ | ✓ | – | – |
| Lihat semua temuan | ✓ | ✓ | hanya miliknya | ✓ |
| Update progress | ✓ | ✓ | hanya miliknya | – |
| Ajukan closing | ✓ | ✓ | ✓ | – |
| Setujui/tolak closing | ✓ | ✓ | – | – |
| Master data | ✓ | – | – | – |
| Export & laporan | ✓ | ✓ | – | ✓ |

**Aturan mutlak:** role `pic` tidak boleh mengubah status langsung menjadi `closed`.
Alur wajib: `open → in_progress → waiting_verification → closed`.

---

## 6. Standar SLA (dari tabel categories, jangan hardcode)

| Kategori | SLA | Warna |
|---|---|---|
| Safety | 1 hari | #DC2626 |
| Maintenance | 2 hari | #2563EB |
| 4K+S | 3 hari | #F59E0B |
| Kualitas | 3 hari | #16A34A |

Area: Cylinder Comp, Crank Case, Crank Shaft, Cylinder Head, Rotary Milling.

---

## 7. Desain

- **Mobile-first.** Rancang untuk lebar 360–430px dulu, desktop belakangan.
- Primary: `#E4002B` (merah Honda). Netral: abu-abu Tailwind.
- Warna status: open=biru, in_progress=kuning, waiting_verification=ungu,
  closed=hijau, overdue=merah.
- **Target sentuh minimal 44×44px** — pengguna memakai sarung tangan kerja.
- Font body minimal 16px.
- Setiap halaman: footer kecil "INTERNAL ENGINEERING USE ONLY".
- Prinsip kritis: **input satu temuan harus selesai dalam ≤ 60 detik.**

---

## 8. Struktur Folder

```
app/
  (auth)/login, register
  (app)/
    page.tsx              → dashboard
    temuan/               → daftar, [id], baru
    tugas-saya/
    laporan/
    rekap/
    master/
    pengaturan/
  api/
    notify/               → email Resend
    cron/                 → reminder harian & mingguan
    ai/draft/             → AI assist (M9)
components/
  ui/                     → shadcn
  findings/ dashboard/ layout/
lib/
  supabase/               → client & server
  utils/
docs/
  PRD.md, schema.sql, milestones/
```

---

## 9. Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY     # server-side only
RESEND_API_KEY
ANTHROPIC_API_KEY             # hanya jika M9 aktif
CRON_SECRET
```

---

## 10. Cara Kerja Sesi

Saya akan bilang, misalnya: *"Baca docs/milestones/M3-capture.md, implementasikan."*

Yang saya harapkan Anda lakukan:
1. Baca file milestone itu dan CLAUDE.md ini.
2. Sebutkan rencana singkat (file apa yang dibuat/diubah) SEBELUM menulis kode.
3. Implementasi.
4. Sebutkan apa yang perlu saya uji manual dan apa yang belum selesai.

Jangan lanjut ke milestone berikutnya tanpa saya minta.
