# M2 — Master Data & Sesi Genba

**Prasyarat:** M1 selesai, akun saya sudah role `admin`.

## Scope
CRUD master data (admin) dan pengelolaan sesi genba bulanan.

## 1. `/master` — Master Data (role admin saja)

Tab: **Area | Mesin | Kategori | Sub-kategori | Pengguna**

Tiap tab: tabel + tombol Tambah + aksi Edit / Nonaktifkan (soft delete via `is_active`).
Jangan sediakan hard delete.

| Tab | Field |
|---|---|
| Area | name, plant, is_active |
| Mesin | area (dropdown), code, name, is_active |
| Kategori | name, sla_days, color_code (color picker), sort_order |
| Sub-kategori | category (dropdown), name, is_active |
| Pengguna | full_name, email (read-only), role (dropdown), department, supervisor (dropdown), is_active |

Catatan: admin tidak bisa membuat user baru dari sini — user dibuat lewat register.
Admin hanya mengubah role dan data profilnya.

## 2. `/sesi` — Sesi Genba (role admin & auditor)

- Daftar sesi: title, execution_date, period, status, jumlah temuan, aksi.
- **Buat Sesi Baru:** title, execution_date, notes. `period` diisi otomatis
  `YYYY-MM` dari execution_date.
- Aksi: **Aktifkan** (status → `active`), **Selesaikan** (status → `completed`).
- Hanya boleh SATU sesi `active`. Jika mengaktifkan sesi baru saat ada yang aktif,
  tampilkan dialog konfirmasi: "Sesi [nama] akan ditutup. Lanjutkan?" lalu set
  sesi lama menjadi `completed`.
- Database punya unique index pada sesi aktif — tangani error-nya dengan pesan jelas,
  jangan biarkan crash.

## Acceptance Criteria
- [ ] Role selain admin tidak bisa membuka `/master` (redirect + pesan)
- [ ] Dropdown mesin ikut terfilter saat area dipilih
- [ ] Mengubah `sla_days` kategori langsung memengaruhi due date temuan baru
- [ ] Tidak pernah ada dua sesi `active` bersamaan
- [ ] Menonaktifkan area tidak menghapus temuan lama yang memakai area itu
