-- UWELL · кабінет: релізи та статистика прослуховувань
-- Виконати один раз: Supabase → SQL Editor → + → Create a new snippet → вставити весь файл → Run.

create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  title text not null,
  kind text not null default 'Сингл',        -- Сингл / EP / Альбом / Кліп
  status text not null default 'В роботі',   -- В роботі / Заплановано / Вийшов
  release_date date,
  cover_url text,
  spotify_url text,
  apple_url text,
  youtube_url text,
  other_url text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.release_stats (
  id uuid primary key default gen_random_uuid(),
  release_id uuid not null references public.releases(id) on delete cascade,
  period date not null,                      -- місяць або дата звіту
  platform text not null default 'Spotify',
  streams bigint not null default 0 check (streams >= 0),
  listeners bigint check (listeners >= 0),
  created_at timestamptz not null default now()
);

create index if not exists releases_artist_idx on public.releases(artist_id);
create index if not exists release_stats_release_idx on public.release_stats(release_id);

alter table public.releases enable row level security;
alter table public.release_stats enable row level security;

drop policy if exists releases_staff on public.releases;
create policy releases_staff on public.releases for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists releases_client on public.releases;
create policy releases_client on public.releases for select using (artist_id = public.my_artist());

drop policy if exists release_stats_staff on public.release_stats;
create policy release_stats_staff on public.release_stats for all using (public.is_staff()) with check (public.is_staff());
drop policy if exists release_stats_client on public.release_stats;
create policy release_stats_client on public.release_stats for select using (
  exists (select 1 from public.releases r where r.id = release_id and r.artist_id = public.my_artist()));

grant select, insert, update, delete on public.releases, public.release_stats to authenticated;
