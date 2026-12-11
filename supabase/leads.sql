-- UWELL · заявки з сайту (форма «Контакти» і калькулятор)
-- Виконати один раз: Supabase → SQL Editor → + → Create a new snippet → вставити весь файл → Run.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 40),
  service text check (char_length(service) <= 120),
  social text check (char_length(social) <= 120),
  message text check (char_length(message) <= 4000),
  status text not null default 'new' check (status in ('new', 'work', 'done', 'spam'))
);
alter table public.leads enable row level security;

-- будь-хто з сайту може лише ДОДАТИ заявку (і тільки зі статусом «нова»)
drop policy if exists leads_insert on public.leads;
create policy leads_insert on public.leads for insert to anon, authenticated with check (status = 'new');
-- бачить і змінює заявки лише команда
drop policy if exists leads_staff on public.leads;
create policy leads_staff on public.leads for all to authenticated using (public.is_staff()) with check (public.is_staff());

grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;
