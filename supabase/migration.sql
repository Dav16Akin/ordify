-- ============================================================
-- Ordify — Supabase Database Migration
-- Run this SQL in your Supabase project's SQL Editor
-- ============================================================

-- 1. VENDORS TABLE
create table if not exists public.vendors (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users(id) on delete cascade not null,
  shop_name        text not null,
  slug             text not null unique,
  whatsapp_number  text not null,
  created_at       timestamptz default now()
);

-- 2. PRODUCTS TABLE
create table if not exists public.products (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid references public.vendors(id) on delete cascade not null,
  name        text not null,
  price       numeric not null default 0,
  image_url   text,
  created_at  timestamptz default now()
);

-- 3. ENABLE ROW LEVEL SECURITY
alter table public.vendors  enable row level security;
alter table public.products enable row level security;

-- 4. VENDORS POLICIES
-- Owners can read their own vendor
create policy "Vendors: owner can select"
  on public.vendors for select
  using (auth.uid() = user_id);

-- Public can read any vendor (needed for /[slug] page)
create policy "Vendors: public can select by slug"
  on public.vendors for select
  using (true);

-- Owners can insert their own vendor
create policy "Vendors: owner can insert"
  on public.vendors for insert
  with check (auth.uid() = user_id);

-- Owners can update their own vendor
create policy "Vendors: owner can update"
  on public.vendors for update
  using (auth.uid() = user_id);

-- Owners can delete their own vendor
create policy "Vendors: owner can delete"
  on public.vendors for delete
  using (auth.uid() = user_id);

-- 5. PRODUCTS POLICIES
-- Public can read all products (needed for shop page)
create policy "Products: public can select"
  on public.products for select
  using (true);

-- Owners can insert products for their shop
create policy "Products: owner can insert"
  on public.products for insert
  with check (
    exists (
      select 1 from public.vendors
      where id = vendor_id and user_id = auth.uid()
    )
  );

-- Owners can update their products
create policy "Products: owner can update"
  on public.products for update
  using (
    exists (
      select 1 from public.vendors
      where id = vendor_id and user_id = auth.uid()
    )
  );

-- Owners can delete their products
create policy "Products: owner can delete"
  on public.products for delete
  using (
    exists (
      select 1 from public.vendors
      where id = vendor_id and user_id = auth.uid()
    )
  );
