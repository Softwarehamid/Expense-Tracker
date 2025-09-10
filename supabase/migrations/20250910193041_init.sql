-- =========================================
-- Expense Tracker DB (safe to re-run)
-- =========================================

-- UUID generator for gen_random_uuid()
create extension if not exists pgcrypto;

-- =========================================
-- Tables
-- =========================================
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  type       text not null default 'expense' check (type in ('expense','income')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  amount      numeric(12,2) not null check (amount >= 0),
  occurred_at date not null default current_date,
  note        text,
  created_at  timestamptz not null default now()
);

-- =========================================
-- Helpful Indexes
-- =========================================
create index if not exists categories_user_id_idx
  on public.categories(user_id);

create index if not exists transactions_user_date_idx
  on public.transactions(user_id, occurred_at desc);

create index if not exists transactions_category_id_idx
  on public.transactions(category_id);

-- =========================================
-- Row-Level Security (RLS)
-- =========================================
alter table public.categories   enable row level security;
alter table public.transactions enable row level security;

-- Drop any old policy names so this script is re-runnable
drop policy if exists "categories by user"                          on public.categories;
drop policy if exists "categories_owner_all"                        on public.categories;

drop policy if exists "transactions by user"                        on public.transactions;
drop policy if exists "transactions read/update/delete by owner"    on public.transactions;
drop policy if exists "transactions insert by owner + own category" on public.transactions;
drop policy if exists "transactions_owner_all"                      on public.transactions;
drop policy if exists "transactions_select"                         on public.transactions;
drop policy if exists "transactions_insert"                         on public.transactions;
drop policy if exists "transactions_update"                         on public.transactions;
drop policy if exists "transactions_delete"                         on public.transactions;

-- Categories: all operations restricted to the row owner
create policy "categories_owner_all"
on public.categories
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Transactions: all ops restricted to owner, and any (insert/update) category must belong to owner
create policy "transactions_owner_all"
on public.transactions
for all
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and (
    category_id is null
    or exists (
      select 1
      from public.categories c
      where c.id = public.transactions.category_id
        and c.user_id = auth.uid()
    )
  )
);

-- =========================================
-- OPTIONAL: Seed default categories for each new auth user
-- Comment out this whole section if you don't want auto seeding
-- =========================================
create or replace function public.seed_default_categories()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Insert once per user (idempotent guard)
  if not exists (select 1 from public.categories where user_id = new.id) then
    insert into public.categories (user_id, name, type) values
      (new.id, 'Groceries',  'expense'),
      (new.id, 'Rent',       'expense'),
      (new.id, 'Transport',  'expense'),
      (new.id, 'Dining',     'expense'),
      (new.id, 'Salary',     'income');
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_seed on auth.users;

create trigger on_auth_user_created_seed
after insert on auth.users
for each row execute function public.seed_default_categories();


create unique index if not exists categories_user_name_unique
  on public.categories (user_id, lower(name));

-- =========================================
-- Done
-- =========================================
