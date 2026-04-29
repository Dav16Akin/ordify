-- ============================================================
-- Ordify Migration v2
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Add sold-out flag to products
alter table public.products
  add column if not exists is_sold_out boolean not null default false;

-- 2. Create storage bucket for product images (public)
insert into storage.buckets (id, name, public)
  values ('product-images', 'product-images', true)
  on conflict (id) do nothing;

-- 3. Storage RLS policies
create policy "Authenticated users can upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated users can delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
