-- UWELL · кабінет: оплати через monobank (онлайн-оплата карткою + надходження з виписки)
-- Виконати один раз: Supabase → SQL Editor → + → Create a new snippet → вставити весь файл → Run.

-- Оплата карткою: рахунок monobank, прив'язаний до оплати
alter table public.payments add column if not exists invoice_id text;
alter table public.payments add column if not exists invoice_url text;
-- Код для призначення платежу при переказі на рахунок, напр. UW-3F9A1C
alter table public.payments add column if not exists pay_code text
  generated always as ('UW-' || upper(substr(replace(id::text, '-', ''), 1, 6))) stored;
create index if not exists payments_invoice_idx on public.payments(invoice_id);

-- Надходження на рахунок ФОП з виписки monobank
create table if not exists public.bank_tx (
  id text primary key,                 -- id операції в monobank
  account text,
  time timestamptz not null,
  amount numeric(12,2) not null,       -- гривні; надходження > 0
  description text,
  comment text,
  counter_name text,
  payment_id uuid references public.payments(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists bank_tx_time_idx on public.bank_tx(time desc);

-- Налаштування студії (реквізити для переказу тощо)
create table if not exists public.app_settings (
  key text primary key,
  value text
);

alter table public.bank_tx enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists bank_tx_staff on public.bank_tx;
create policy bank_tx_staff on public.bank_tx for all using (public.is_staff()) with check (public.is_staff());

-- реквізити бачать усі, хто увійшов (артисти теж — щоб оплатити переказом); змінює лише адмін
drop policy if exists settings_read on public.app_settings;
create policy settings_read on public.app_settings for select using (auth.uid() is not null and key in ('iban', 'recipient', 'tax_id'));
drop policy if exists settings_staff_read on public.app_settings;
create policy settings_staff_read on public.app_settings for select using (public.is_staff());
drop policy if exists settings_admin on public.app_settings;
create policy settings_admin on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.bank_tx, public.app_settings to authenticated;
