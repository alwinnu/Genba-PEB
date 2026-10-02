-- Usulan perubahan skema dari Claude Code. Review dulu sebelum dijalankan.
-- Jalankan di Supabase SQL Editor SETELAH docs/schema.sql Script 1–7.
-- Semua bagian di bawah sudah diuji di PostgreSQL 16 lokal (stub auth.uid()).

-- ============================================================
-- Fix 1 — Nomor temuan GNB-YYMM-NNN gagal mulai temuan ke-2
-- ============================================================
-- Bug: substring(finding_no from 13) pada 'GNB-2610-001' (12 karakter) = ''
--      → ''::int error "invalid input syntax for type integer".
--      Akibatnya insert temuan kedua di bulan yang sama SELALU gagal.
-- Fix: ambil bagian setelah '-' kedua, dan kunci per prefix supaya dua auditor
--      yang submit bersamaan tidak dapat nomor yang sama.
create or replace function public.set_finding_no()
returns trigger language plpgsql as $$
declare
  prefix text;
  next_seq int;
begin
  prefix := 'GNB-' || to_char(now(), 'YYMM');
  perform pg_advisory_xact_lock(hashtext(prefix));
  select coalesce(max(split_part(finding_no, '-', 3)::int), 0) + 1
    into next_seq
    from public.findings
   where finding_no like prefix || '-%';
  new.finding_no := prefix || '-' || lpad(next_seq::text, 3, '0');
  return new;
end; $$;

-- ============================================================
-- Fix 2 — View v_findings membocorkan semua temuan ke PIC
-- ============================================================
-- Bug: view Postgres default berjalan dengan hak pemilik view (postgres),
--      jadi RLS tabel findings TIDAK berlaku. PIC bisa baca semua temuan
--      lewat v_findings, padahal CLAUDE.md mewajibkan baca dari view ini.
alter view public.v_findings set (security_invoker = true);

-- ============================================================
-- Fix 3 — PIC bisa menjadikan dirinya admin
-- ============================================================
-- Bug: policy "profile_self_update" mengizinkan user update row profilnya
--      sendiri tanpa batas kolom → update role='admin' berhasil.
-- Fix: hanya admin yang boleh mengubah role / is_active / email.
--      auth.uid() null (SQL Editor / service role) tetap diizinkan,
--      supaya Script 8 tetap bisa dipakai.
create or replace function public.guard_profile_update()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null
     and public.current_role() is distinct from 'admin'
     and (new.role      is distinct from old.role
       or new.is_active is distinct from old.is_active
       or new.email     is distinct from old.email) then
    raise exception 'Hanya admin yang boleh mengubah role, status aktif, atau email.';
  end if;
  return new;
end; $$;

create trigger trg_guard_profile
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ============================================================
-- Fix 4 — Aturan "PIC tidak boleh closing" belum ditegakkan database
-- ============================================================
-- Bug: policy "finding_update" mengizinkan PIC update kolom apa saja di
--      temuannya, termasuk status='closed', pic_id, due_date.
--      Aturan mutlak di CLAUDE.md hanya bergantung pada UI.
-- Fix: alur status dikunci di database:
--      open → in_progress → waiting_verification → closed
--      waiting_verification → in_progress (ditolak auditor)
--      Langkah ke closed / tolak hanya admin/auditor. Admin bebas.
create or replace function public.guard_finding_update()
returns trigger language plpgsql as $$
declare
  r user_role := public.current_role();
begin
  if auth.uid() is null or r = 'admin' then
    return new;
  end if;

  if r = 'pic' and (
       new.pic_id      is distinct from old.pic_id
    or new.due_date    is distinct from old.due_date
    or new.category_id is distinct from old.category_id
    or new.reported_by is distinct from old.reported_by
    or new.verified_by is distinct from old.verified_by
    or new.closed_at   is distinct from old.closed_at
    or new.session_id  is distinct from old.session_id) then
    raise exception 'PIC tidak boleh mengubah PIC, due date, kategori, atau data verifikasi.';
  end if;

  if new.status is distinct from old.status then
    if not (
         (old.status = 'open'                 and new.status = 'in_progress')
      or (old.status = 'in_progress'          and new.status = 'waiting_verification')
      or (old.status = 'waiting_verification' and new.status in ('closed','in_progress')
          and r = 'auditor')
    ) then
      raise exception 'Perubahan status dari % ke % tidak diizinkan.', old.status, new.status;
    end if;
  end if;

  return new;
end; $$;

create trigger trg_guard_finding
  before update on public.findings
  for each row execute function public.guard_finding_update();
