-- ASM Invoice Supabase Schema (Postgres 17 + RLS) — Idempotent

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  profile_key text not null check (profile_key in ('interiors', 'traders')),
  name text not null,
  short_name text not null,
  location text not null,
  subtitle text not null default '',
  address text not null,
  gstin text not null,
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, profile_key)
);

create index if not exists business_profiles_user_id_idx
  on public.business_profiles (user_id);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  description text not null,
  hsn_code text not null default '',
  rate numeric(12, 2) not null default 0 check (rate >= 0),
  unit text not null default 'PCS',
  tax_rate numeric(5, 2) not null default 18 check (tax_rate >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_user_created_idx
  on public.products (user_id, created_at desc);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  business_profile text not null default 'interiors' check (business_profile in ('interiors', 'traders')),
  tax_type text not null default 'local' check (tax_type in ('local', 'igst')),
  invoice_no text not null default '',
  invoice_date date not null default current_date,
  customer_name text not null default 'Unknown',
  customer_gstin text not null default '',
  net_amount numeric(14, 2) not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invoices_user_created_idx
  on public.invoices (user_id, created_at desc);

alter table public.business_profiles enable row level security;
alter table public.products enable row level security;
alter table public.invoices enable row level security;

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_business_profiles_updated_at') then
    create trigger trg_business_profiles_updated_at
      before update on public.business_profiles
      for each row execute function public.set_updated_at();
  end if;

  if not exists (select 1 from pg_trigger where tgname = 'trg_products_updated_at') then
    create trigger trg_products_updated_at
      before update on public.products
      for each row execute function public.set_updated_at();
  end if;

  if not exists (select 1 from pg_trigger where tgname = 'trg_invoices_updated_at') then
    create trigger trg_invoices_updated_at
      before update on public.invoices
      for each row execute function public.set_updated_at();
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'business_profiles' and policyname = 'business_profiles_select_own') then
    create policy "business_profiles_select_own" on public.business_profiles for select to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'business_profiles' and policyname = 'business_profiles_insert_own') then
    create policy "business_profiles_insert_own" on public.business_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'business_profiles' and policyname = 'business_profiles_update_own') then
    create policy "business_profiles_update_own" on public.business_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'business_profiles' and policyname = 'business_profiles_delete_own') then
    create policy "business_profiles_delete_own" on public.business_profiles for delete to authenticated using ((select auth.uid()) = user_id);
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'products' and policyname = 'products_select_own') then
    create policy "products_select_own" on public.products for select to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'products' and policyname = 'products_insert_own') then
    create policy "products_insert_own" on public.products for insert to authenticated with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'products' and policyname = 'products_update_own') then
    create policy "products_update_own" on public.products for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'products' and policyname = 'products_delete_own') then
    create policy "products_delete_own" on public.products for delete to authenticated using ((select auth.uid()) = user_id);
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'invoices' and policyname = 'invoices_select_own') then
    create policy "invoices_select_own" on public.invoices for select to authenticated using ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'invoices' and policyname = 'invoices_insert_own') then
    create policy "invoices_insert_own" on public.invoices for insert to authenticated with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'invoices' and policyname = 'invoices_update_own') then
    create policy "invoices_update_own" on public.invoices for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'invoices' and policyname = 'invoices_delete_own') then
    create policy "invoices_delete_own" on public.invoices for delete to authenticated using ((select auth.uid()) = user_id);
  end if;
end $$;
