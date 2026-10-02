# e-Genba PEB

Aplikasi web internal untuk mengelola temuan genba Divisi Process Engineering B.
Konteks lengkap: `CLAUDE.md`, `docs/PRD.md`, `docs/milestones/`.

## Menjalankan lokal

1. Jalankan `docs/schema.sql` (Script 1–7) dan `docs/schema-changes.sql` di Supabase SQL Editor.
2. `cp .env.example .env.local`, isi URL dan anon key dari Supabase → Project Settings → API.
3. `npm install`
4. `npm run dev` → buka http://localhost:3000
