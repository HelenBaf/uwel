-- UWELL · кабінет: нові ролі команди (саунд-продюсер, мікс/мастер-інженер, відеограф)
-- Виконати один раз: Supabase → SQL Editor → + → Create a new snippet → вставити весь файл → Run.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('admin', 'staff', 'producer', 'engineer', 'videographer', 'client'));

-- усі ролі, крім «Артист», — це команда студії з повним робочим доступом
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid()
    and role in ('admin', 'staff', 'producer', 'engineer', 'videographer'));
$$;
