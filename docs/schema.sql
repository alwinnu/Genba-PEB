-- e-Genba PEB — Database Schema (Supabase PostgreSQL)
-- Jalankan BERURUTAN di Supabase SQL Editor, satu script per RUN.
-- Script 7 dijalankan SETELAH bucket 'finding-photos' dibuat (private) lewat UI.

-- ============================================================
-- Script 1 — Extension & Enum
-- ============================================================
-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists vector;

-- Enum types
create type user_role as enum ('admin', 'auditor', 'pic', 'viewer');
create type finding_status as enum ('open', 'in_progress', 'waiting_verification', 'closed');
create type risk_level as enum ('high', 'medium', 'low');
create type photo_type as enum ('before', 'after');
create type session_status as enum ('draft', 'active', 'completed');

-- ============================================================
-- Script 2 — Master Tables
-- ============================================================
-- PROFILES (extend auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role user_role not null default 'pic',
  department text,
  supervisor_id uuid references public.profiles(id),
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- AREAS
create table public.areas (
  id serial primary key,
  name text not null unique,
  plant text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- MACHINES
create table public.machines (
  id serial primary key,
  area_id int not null references public.areas(id) on delete cascade,
  code text not null,
  name text,
  qr_token uuid not null default uuid_generate_v4(),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (area_id, code)
);

-- CATEGORIES
create table public.categories (
  id serial primary key,
  name text not null unique,
  sla_days int not null default 3,
  color_code text default '#6B7280',
  sort_order int default 0,
  is_active boolean not null default true
);

-- SUBCATEGORIES
create table public.subcategories (
  id serial primary key,
  category_id int not null references public.categories(id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  unique (category_id, name)
);

-- GENBA SESSIONS
create table public.genba_sessions (
  id serial primary key,
  title text not null,
  execution_date date not null,
  period text not null,               -- format: 'YYYY-MM'
  status session_status not null default 'draft',
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create unique index idx_one_active_session
  on public.genba_sessions (status) where status = 'active';

-- ============================================================
-- Script 3 — Transaction Tables
-- ============================================================
-- FINDINGS
create table public.findings (
  id serial primary key,
  finding_no text unique,
  session_id int not null references public.genba_sessions(id),
  area_id int not null references public.areas(id),
  machine_id int references public.machines(id),
  machine_text text,
  category_id int not null references public.categories(id),
  subcategory_id int references public.subcategories(id),
  description text not null,
  improvement_focus text,
  risk_level risk_level not null default 'medium',
  reported_by uuid not null references public.profiles(id),
  pic_id uuid references public.profiles(id),
  due_date date not null,
  status finding_status not null default 'open',
  ai_assisted boolean not null default false,
  repeat_of_id int references public.findings(id),
  root_cause text,
  countermeasure text,
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  reject_reason text,
  closed_at timestamptz,
  verified_by uuid references public.profiles(id),
  description_embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_findings_session on public.findings(session_id);
create index idx_findings_status  on public.findings(status);
create index idx_findings_pic     on public.findings(pic_id);
create index idx_findings_area    on public.findings(area_id);
create index idx_findings_due     on public.findings(due_date);

-- FINDING PHOTOS
create table public.finding_photos (
  id serial primary key,
  finding_id int not null references public.findings(id) on delete cascade,
  storage_path text not null,
  photo_type photo_type not null default 'before',
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index idx_photos_finding on public.finding_photos(finding_id);

-- ACTIVITY LOGS
create table public.activity_logs (
  id serial primary key,
  finding_id int not null references public.findings(id) on delete cascade,
  user_id uuid references public.profiles(id),
  action text not null,
  status_from finding_status,
  status_to finding_status,
  note text,
  created_at timestamptz not null default now()
);
create index idx_logs_finding on public.activity_logs(finding_id);

-- NOTIFICATIONS
create table public.notifications (
  id serial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  finding_id int references public.findings(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  channel text not null default 'in_app',
  is_read boolean not null default false,
  sent_at timestamptz not null default now()
);
create index idx_notif_user on public.notifications(user_id, is_read);

-- ============================================================
-- Script 4 — Functions & Triggers
-- ============================================================
-- Auto-create profile saat user baru signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'pic'
  );
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: ambil role user aktif (security definer, mencegah RLS rekursif)
create or replace function public.current_role()
returns user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Auto-generate nomor temuan: GNB-YYMM-NNN
create or replace function public.set_finding_no()
returns trigger language plpgsql as $$
declare
  prefix text;
  next_seq int;
begin
  prefix := 'GNB-' || to_char(now(), 'YYMM');
  select coalesce(max(substring(finding_no from 13)::int), 0) + 1
    into next_seq
    from public.findings
   where finding_no like prefix || '-%';
  new.finding_no := prefix || '-' || lpad(next_seq::text, 3, '0');
  return new;
end; $$;

create trigger trg_set_finding_no
  before insert on public.findings
  for each row when (new.finding_no is null)
  execute function public.set_finding_no();

-- Auto due_date dari SLA kategori (hanya jika tidak diisi)
create or replace function public.set_due_date()
returns trigger language plpgsql as $$
declare sla int;
begin
  if new.due_date is null then
    select sla_days into sla from public.categories where id = new.category_id;
    new.due_date := current_date + coalesce(sla, 3);
  end if;
  return new;
end; $$;

create trigger trg_set_due_date
  before insert on public.findings
  for each row execute function public.set_due_date();

-- Auto updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;

create trigger trg_touch_findings
  before update on public.findings
  for each row execute function public.touch_updated_at();

-- Log otomatis setiap perubahan status
create or replace function public.log_status_change()
returns trigger language plpgsql as $$
begin
  if new.status is distinct from old.status then
    insert into public.activity_logs (finding_id, user_id, action, status_from, status_to)
    values (new.id, auth.uid(), 'status_change', old.status, new.status);
  end if;
  return new;
end; $$;

create trigger trg_log_status
  after update on public.findings
  for each row execute function public.log_status_change();

-- VIEW: temuan + flag overdue (dihitung, bukan disimpan)
create or replace view public.v_findings as
select f.*,
       (f.status <> 'closed' and f.due_date < current_date) as is_overdue,
       case when f.closed_at is not null
            then date_part('day', f.closed_at - f.created_at)::int end as days_to_close
from public.findings f;

-- ============================================================
-- Script 5 — Row Level Security
-- ============================================================
alter table public.profiles        enable row level security;
alter table public.areas           enable row level security;
alter table public.machines        enable row level security;
alter table public.categories      enable row level security;
alter table public.subcategories   enable row level security;
alter table public.genba_sessions  enable row level security;
alter table public.findings        enable row level security;
alter table public.finding_photos  enable row level security;
alter table public.activity_logs   enable row level security;
alter table public.notifications   enable row level security;

-- PROFILES
create policy "profile_self_read" on public.profiles
  for select using (id = auth.uid() or public.current_role() in ('admin','auditor','viewer'));
create policy "profile_self_update" on public.profiles
  for update using (id = auth.uid() or public.current_role() = 'admin');
create policy "profile_admin_all" on public.profiles
  for all using (public.current_role() = 'admin');

-- MASTER DATA: semua user login boleh baca, hanya admin boleh ubah
create policy "master_read_areas" on public.areas for select using (auth.uid() is not null);
create policy "master_write_areas" on public.areas for all using (public.current_role() = 'admin');

create policy "master_read_machines" on public.machines for select using (auth.uid() is not null);
create policy "master_write_machines" on public.machines for all using (public.current_role() = 'admin');

create policy "master_read_cat" on public.categories for select using (auth.uid() is not null);
create policy "master_write_cat" on public.categories for all using (public.current_role() = 'admin');

create policy "master_read_subcat" on public.subcategories for select using (auth.uid() is not null);
create policy "master_write_subcat" on public.subcategories for all using (public.current_role() = 'admin');

-- SESSIONS
create policy "session_read" on public.genba_sessions
  for select using (auth.uid() is not null);
create policy "session_write" on public.genba_sessions
  for all using (public.current_role() in ('admin','auditor'));

-- FINDINGS
-- Baca: admin/auditor/viewer lihat semua; PIC hanya miliknya
create policy "finding_read" on public.findings
  for select using (
    public.current_role() in ('admin','auditor','viewer')
    or pic_id = auth.uid()
    or reported_by = auth.uid()
  );

-- Buat: hanya admin/auditor
create policy "finding_insert" on public.findings
  for insert with check (public.current_role() in ('admin','auditor'));

-- Update: admin/auditor bebas; PIC hanya temuannya sendiri
create policy "finding_update" on public.findings
  for update using (
    public.current_role() in ('admin','auditor')
    or pic_id = auth.uid()
  );

-- Hapus: admin saja
create policy "finding_delete" on public.findings
  for delete using (public.current_role() = 'admin');

-- PHOTOS (mengikuti hak akses temuan induk)
create policy "photo_read" on public.finding_photos
  for select using (exists (
    select 1 from public.findings f where f.id = finding_id
      and (public.current_role() in ('admin','auditor','viewer')
           or f.pic_id = auth.uid() or f.reported_by = auth.uid())
  ));
create policy "photo_insert" on public.finding_photos
  for insert with check (exists (
    select 1 from public.findings f where f.id = finding_id
      and (public.current_role() in ('admin','auditor') or f.pic_id = auth.uid())
  ));
create policy "photo_delete" on public.finding_photos
  for delete using (public.current_role() in ('admin','auditor'));

-- LOGS
create policy "log_read" on public.activity_logs
  for select using (exists (
    select 1 from public.findings f where f.id = finding_id
      and (public.current_role() in ('admin','auditor','viewer')
           or f.pic_id = auth.uid() or f.reported_by = auth.uid())
  ));
create policy "log_insert" on public.activity_logs
  for insert with check (auth.uid() is not null);

-- NOTIFICATIONS
create policy "notif_own" on public.notifications
  for all using (user_id = auth.uid());

-- ============================================================
-- Script 6 — Seed Master Data
-- ============================================================
-- Kategori + SLA (sesuai standar PEB)
insert into public.categories (name, sla_days, color_code, sort_order) values
  ('Safety',      1, '#DC2626', 1),
  ('4K+S',        3, '#F59E0B', 2),
  ('Maintenance', 2, '#2563EB', 3),
  ('Kualitas',    3, '#16A34A', 4);

-- Sub-kategori
insert into public.subcategories (category_id, name)
select id, s.name from public.categories c,
  (values ('Safety interlock / door switch'),
          ('Tower lamp / alarm indicator'),
          ('Tripping hazard'),
          ('APD tidak sesuai'),
          ('Guarding / cover mesin')) as s(name)
where c.name = 'Safety';

insert into public.subcategories (category_id, name)
select id, s.name from public.categories c,
  (values ('Marking area / demarcation'),
          ('Housekeeping / kebersihan'),
          ('Layout part tidak sesuai'),
          ('Benda asing di area listrik'),
          ('Visual management')) as s(name)
where c.name = '4K+S';

insert into public.subcategories (category_id, name)
select id, s.name from public.categories c,
  (values ('Alarm mesin'),
          ('Chip conveyor'),
          ('Kebocoran oli / coolant'),
          ('Abnormal noise / vibration'),
          ('Spare part / consumable')) as s(name)
where c.name = 'Maintenance';

insert into public.subcategories (category_id, name)
select id, s.name from public.categories c,
  (values ('Dimensi out of spec'),
          ('Defect visual part'),
          ('Alat ukur tidak terkalibrasi'),
          ('Standar kerja tidak diikuti')) as s(name)
where c.name = 'Kualitas';

-- Area
insert into public.areas (name, plant) values
  ('Cylinder Comp',  'AHMPM'),
  ('Crank Case',     'AHMPM'),
  ('Crank Shaft',    'AHMPM'),
  ('Cylinder Head',  'AHMPM'),
  ('Rotary Milling', 'AHMPM');

-- Mesin / OP (dari data genba existing — lengkapi sesuai kondisi aktual)
insert into public.machines (area_id, code, name)
select a.id, m.code, m.name from public.areas a,
  (values ('OP100','Cylinder Head OP100')) as m(code, name)
where a.name = 'Cylinder Head';

insert into public.machines (area_id, code, name)
select a.id, m.code, m.name from public.areas a,
  (values ('TU099','Crank Shaft TU099'),
          ('TU099C','Crank Shaft TU099C')) as m(code, name)
where a.name = 'Crank Shaft';

insert into public.machines (area_id, code, name)
select a.id, m.code, m.name from public.areas a,
  (values ('GO015c','Cylinder Comp GO015c')) as m(code, name)
where a.name = 'Cylinder Comp';

insert into public.machines (area_id, code, name)
select a.id, 'QC', 'Crank Case QC Area' from public.areas a where a.name = 'Crank Case';

-- ============================================================
-- Script 7 — Storage Bucket (jalankan setelah bucket dibuat)
-- ============================================================
create policy "photo_upload_auth" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'finding-photos');

create policy "photo_read_auth" on storage.objects
  for select to authenticated
  using (bucket_id = 'finding-photos');

create policy "photo_delete_owner" on storage.objects
  for delete to authenticated
  using (bucket_id = 'finding-photos' and owner = auth.uid());

-- ============================================================
-- Script 8 — Set Diri Anda Sebagai Admin
-- ============================================================
update public.profiles
set role = 'admin', full_name = 'Alwin', department = 'PEB'
where email = 'EMAIL_ANDA@ahm.co.id';

-- ============================================================
-- Script 8 — Jadikan diri Anda admin (setelah signup pertama)
-- ============================================================
-- update public.profiles set role='admin', full_name='Alwin', department='PEB'
--  where email = 'EMAIL_ANDA@ahm.co.id';