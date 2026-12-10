-- UWELL · кабінет студії
-- Виконати один раз: Supabase → SQL Editor → New query → вставити весь файл → Run.

-- ── Таблиці ─────────────────────────────────────────────
create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text,            -- контактна особа
  phone text,
  social text,             -- Telegram / Instagram
  email text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'client' check (role in ('admin','staff','client')),
  artist_id uuid references public.artists(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  title text not null,
  service text,            -- що робимо: трек під ключ, зведення, кліп…
  stage text not null default 'Домовленість',
  deadline date,
  price numeric(12,2) not null default 0,
  responsible text,        -- хто з команди веде
  notes text,
  gcal_event_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  due_date date,           -- коли треба оплатити (план)
  paid_at date,            -- коли оплатили (факт); порожньо = ще не оплачено
  method text,
  note text,
  gcal_event_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references public.artists(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  kind text not null default 'Запис',
  engineer text,
  status text not null default 'Заплановано',
  note text,
  gcal_event_id text,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index if not exists projects_artist_idx on public.projects(artist_id);
create index if not exists payments_project_idx on public.payments(project_id);
create index if not exists sessions_artist_idx on public.sessions(artist_id);
create index if not exists sessions_starts_idx on public.sessions(starts_at);

-- ── Хто є хто ───────────────────────────────────────────
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','staff'));
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.my_artist() returns uuid
language sql stable security definer set search_path = public as $$
  select artist_id from public.profiles where id = auth.uid();
$$;

-- Новий користувач автоматично отримує профіль (роль «клієнт», без артиста = нічого не бачить)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Права доступу (RLS) ─────────────────────────────────
alter table public.artists  enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.payments enable row level security;
alter table public.sessions enable row level security;

-- профілі: кожен бачить себе, команда бачить усіх, змінює ролі лише адмін
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (id = auth.uid() or public.is_staff());
drop policy if exists profiles_admin on public.profiles;
create policy profiles_admin on public.profiles for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists profiles_admin_del on public.profiles;
create policy profiles_admin_del on public.profiles for delete using (public.is_admin());

-- команда: повний доступ; артист: лише своє, тільки читання
drop policy if exists artists_staff on public.artists;
create policy artists_staff on public.artists for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists artists_client on public.artists;
create policy artists_client on public.artists for select using (id = public.my_artist());

drop policy if exists projects_staff on public.projects;
create policy projects_staff on public.projects for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists projects_client on public.projects;
create policy projects_client on public.projects for select using (artist_id = public.my_artist());

drop policy if exists payments_staff on public.payments;
create policy payments_staff on public.payments for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists payments_client on public.payments;
create policy payments_client on public.payments for select using (
  exists (select 1 from public.projects p where p.id = project_id and p.artist_id = public.my_artist()));

drop policy if exists sessions_staff on public.sessions;
create policy sessions_staff on public.sessions for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists sessions_client on public.sessions;
create policy sessions_client on public.sessions for select using (artist_id = public.my_artist());

-- ── Доступ через API (потрібно, якщо в проєкті вимкнено «Grant API access to new tables automatically») ──
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.artists, public.projects, public.payments, public.sessions to authenticated;
grant select, update, delete on public.profiles to authenticated;
grant execute on function public.is_staff(), public.is_admin(), public.my_artist() to authenticated;

-- ── Перший адміністратор ────────────────────────────────
-- Після того як ви зареєструєтесь на сайті, виконайте (підставте свою пошту):
-- update public.profiles set role = 'admin' where email = 'ваша@пошта.com';
