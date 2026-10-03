# M1 — Fondasi, Auth & Layout

**Prasyarat:** Skema database sudah dijalankan di Supabase (`docs/schema.sql` Script 1–7).

## Scope
Setup project, autentikasi, layout navigasi, proteksi route. Belum ada fitur temuan.

## Yang Dibuat

### 1. Project setup
- Next.js 14 App Router + TypeScript + Tailwind + shadcn/ui
- Supabase client: `lib/supabase/client.ts` (browser) dan `lib/supabase/server.ts` (server)
- Type generator dari Supabase → `lib/supabase/types.ts`

### 2. Autentikasi
- `/login` — email + password
- `/register` — email, password, nama lengkap (masuk ke `raw_user_meta_data.full_name`)
- Middleware: user belum login → redirect `/login`
- Setelah login, ambil row `profiles` milik user dan simpan di context/provider

### 3. Layout
**Mobile (utama):** bottom navigation 5 item
`Beranda | Temuan | [+] | Tugas Saya | Laporan`
Tombol `+` di tengah, lebih besar, warna primary, menuju `/temuan/baru`.

**Desktop:** sidebar kiri dengan menu sama + `Master Data` (khusus admin) + `Pengaturan`.

**Header:** judul halaman, ikon notifikasi (placeholder, belum berfungsi), avatar user.

### 4. Halaman profil
`/pengaturan` — tampilkan nama, email, role, department. Tombol logout.

### 5. Placeholder
Halaman `/`, `/temuan`, `/tugas-saya`, `/laporan` cukup berisi judul + teks
"Belum tersedia". Jangan diisi apa pun.

## Visibilitas menu per role
- `admin` → semua menu + Master Data
- `auditor` → semua kecuali Master Data
- `pic` → Beranda, Tugas Saya, Pengaturan (sembunyikan tombol `+` dan Laporan)
- `viewer` → Beranda, Temuan, Laporan, Pengaturan (sembunyikan `+` dan Tugas Saya)

## Acceptance Criteria
- [ ] Register berhasil membuat row di `profiles` dengan role default `pic`
- [ ] Login gagal menampilkan pesan error bahasa Indonesia
- [ ] Akses `/` tanpa login → redirect ke `/login`
- [ ] Menu yang tampil sesuai role
- [ ] Bottom nav tidak menutupi konten (ada padding bawah yang cukup)
- [ ] Tampilan rapi di lebar 375px

## Catatan
Setelah M1 jalan, saya akan signup lalu menjalankan Script 8 di Supabase untuk
menjadikan akun saya `admin`.
