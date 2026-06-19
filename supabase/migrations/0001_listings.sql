-- Phase 2 — listings table + Row Level Security.
-- Run this in the Supabase dashboard: SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists public.listings (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references auth.users (id) on delete cascade,
  product_name          text not null,
  product_description   text not null default '',
  condition             text not null,
  price                 numeric not null check (price >= 0),
  marketplace           text not null,
  tone                  text not null,
  generated_title       text not null,
  generated_description text not null,
  selling_points        jsonb not null default '[]'::jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Fast "my listings" lookups, newest first.
create index if not exists listings_user_id_created_at_idx
  on public.listings (user_id, created_at desc);

-- Keep updated_at fresh on every update.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- Row Level Security: a user may only touch their own rows.
alter table public.listings enable row level security;

drop policy if exists "listings_select_own" on public.listings;
create policy "listings_select_own"
  on public.listings for select
  using (auth.uid() = user_id);

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings for insert
  with check (auth.uid() = user_id);

drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own"
  on public.listings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own"
  on public.listings for delete
  using (auth.uid() = user_id);
