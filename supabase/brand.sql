-- UWELL · кабінет: партнерства з брендами (амбасадорство, реклама)
-- Виконати один раз: Supabase → SQL Editor → + → Create a new snippet → вставити весь файл → Run.

-- Тип проєкту: studio — платить артист; brand — платить бренд, артист отримує частку
alter table public.projects add column if not exists kind text not null default 'studio';
alter table public.projects drop constraint if exists projects_kind_check;
alter table public.projects add constraint projects_kind_check check (kind in ('studio', 'brand'));
alter table public.projects add column if not exists payer text;        -- назва бренду
alter table public.projects add column if not exists payer_code text;   -- ЄДРПОУ / ІПН бренду
alter table public.projects add column if not exists artist_share numeric(12,2) not null default 0; -- частка артиста, ₴

-- Напрям оплати: in — гроші прийшли нам; out — ми виплатили артисту його частку
alter table public.payments add column if not exists direction text not null default 'in';
alter table public.payments drop constraint if exists payments_direction_check;
alter table public.payments add constraint payments_direction_check check (direction in ('in', 'out'));

-- Артист у партнерстві бачить лише виплати йому, а не надходження від бренду
drop policy if exists payments_client on public.payments;
create policy payments_client on public.payments for select using (
  exists (select 1 from public.projects p where p.id = project_id and p.artist_id = public.my_artist()
          and (p.kind = 'studio' or direction = 'out')));
