-- Run this in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New Query)

-- 1. Create table for scrapbook data
create table if not exists public.scrapbook_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.scrapbook_state enable row level security;

drop policy if exists "Allow public read scrapbook" on public.scrapbook_state;
create policy "Allow public read scrapbook"
  on public.scrapbook_state
  for select
  to anon, authenticated
  using (id = 'main');

drop policy if exists "Allow public insert scrapbook" on public.scrapbook_state;
create policy "Allow public insert scrapbook"
  on public.scrapbook_state
  for insert
  to anon, authenticated
  with check (id = 'main');

drop policy if exists "Allow public update scrapbook" on public.scrapbook_state;
create policy "Allow public update scrapbook"
  on public.scrapbook_state
  for update
  to anon, authenticated
  using (id = 'main')
  with check (id = 'main');

-- 2. Create public storage bucket for uploaded photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'scrapbook-photos',
  'scrapbook-photos',
  true,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 15728640,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

drop policy if exists "Public read scrapbook photos" on storage.objects;
create policy "Public read scrapbook photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'scrapbook-photos');

drop policy if exists "Public upload scrapbook photos" on storage.objects;
create policy "Public upload scrapbook photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'scrapbook-photos');

drop policy if exists "Public update scrapbook photos" on storage.objects;
create policy "Public update scrapbook photos"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'scrapbook-photos')
  with check (bucket_id = 'scrapbook-photos');

drop policy if exists "Public delete scrapbook photos" on storage.objects;
create policy "Public delete scrapbook photos"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'scrapbook-photos');
