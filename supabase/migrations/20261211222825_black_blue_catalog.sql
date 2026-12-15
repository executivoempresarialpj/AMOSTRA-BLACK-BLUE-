begin;

create table public.black_blue_catalog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.black_blue_catalog_products (
  sku text primary key check (sku ~ '^[A-Z0-9][A-Z0-9._-]{0,59}$'),
  name text not null check (char_length(btrim(name)) between 1 and 180),
  category text not null check (char_length(btrim(category)) between 1 and 100),
  volume text not null default '' check (char_length(volume) <= 80),
  price_cents integer not null check (price_cents between 0 and 99999999),
  description text not null default '' check (char_length(description) <= 3000),
  usage text not null default '' check (char_length(usage) <= 3000),
  photo_url text not null default '' check (char_length(photo_url) <= 2048 and (photo_url = '' or photo_url like 'https://%')),
  photo_path text not null default '',
  published boolean not null default false
);

alter table public.black_blue_catalog_admins enable row level security;
alter table public.black_blue_catalog_products enable row level security;

revoke all on public.black_blue_catalog_admins, public.black_blue_catalog_products from public, anon, authenticated;
grant select on public.black_blue_catalog_admins to authenticated;
grant select on public.black_blue_catalog_products to anon;
grant select, insert, update on public.black_blue_catalog_products to authenticated;

create policy "Read own Black Blue authorization" on public.black_blue_catalog_admins
for select to authenticated using (user_id = (select auth.uid()));

create policy "Read published Black Blue products" on public.black_blue_catalog_products
for select to anon, authenticated using (published);

create policy "Read Black Blue drafts" on public.black_blue_catalog_products
for select to authenticated using (
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

create policy "Create Black Blue products" on public.black_blue_catalog_products
for insert to authenticated with check (
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

create policy "Edit Black Blue products" on public.black_blue_catalog_products
for update to authenticated using (
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
) with check (
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('black-blue-catalog-photos', 'black-blue-catalog-photos', true, 6291456,
        array['image/jpeg', 'image/png', 'image/webp']);

create policy "Upload Black Blue photos" on storage.objects for insert to authenticated with check (
  bucket_id = 'black-blue-catalog-photos' and
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

create policy "Read Black Blue admin photos" on storage.objects for select to authenticated using (
  bucket_id = 'black-blue-catalog-photos' and
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

create policy "Remove Black Blue admin photos" on storage.objects for delete to authenticated using (
  bucket_id = 'black-blue-catalog-photos' and
  exists (select 1 from public.black_blue_catalog_admins where user_id = (select auth.uid()))
);

commit;
