-- ENTRETELAS L.F. — ejecutar en Supabase > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table if not exists public.categories (id uuid primary key default gen_random_uuid(),name text not null,slug text not null unique,description text default '',sort_order integer not null default 0,active boolean not null default true,created_at timestamptz not null default now());
create table if not exists public.products (id uuid primary key default gen_random_uuid(),name text not null,slug text unique,description text default '',category_id uuid references public.categories(id) on delete set null,price numeric(12,2),price_label text default 'Consultar precio',image_url text,technique text[] not null default '{}',variants jsonb not null default '[]'::jsonb,featured boolean not null default false,active boolean not null default true,sort_order integer not null default 0,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index if not exists products_category_active_idx on public.products(category_id,active,sort_order);
alter table public.admins enable row level security;alter table public.categories enable row level security;alter table public.products enable row level security;
drop policy if exists "Admins can read own admin row" on public.admins;
create policy "Admins can read own admin row" on public.admins for select to authenticated using (auth.uid()=user_id);
drop policy if exists "Public read active categories" on public.categories;
create policy "Public read active categories" on public.categories for select to anon,authenticated using (active=true or exists(select 1 from public.admins a where a.user_id=auth.uid()));
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated using (exists(select 1 from public.admins a where a.user_id=auth.uid())) with check (exists(select 1 from public.admins a where a.user_id=auth.uid()));
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select to anon,authenticated using (active=true or exists(select 1 from public.admins a where a.user_id=auth.uid()));
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (exists(select 1 from public.admins a where a.user_id=auth.uid())) with check (exists(select 1 from public.admins a where a.user_id=auth.uid()));
insert into public.categories(name,slug,description,sort_order) values
('Indumentaria','indumentaria','Remeras, buzos y gorras personalizadas.',1),('Tazas y bebidas','tazas-y-bebidas','Tazas, mates, botellas y jarros térmicos.',2),('Escolar y jardín','escolar-y-jardin','Sets de jardín, cartucheras y loncheras.',3),('Deportes','deportes','Botineros y canilleras personalizadas.',4),('Accesorios','accesorios','Bolsos materos, llaveros y bolsas de friselina.',5),('Hogar y regalos','hogar-y-regalos','Almohadones y sets parrilleros.',6),('Impresión 3D','impresion-3d','Objetos y diseños realizados mediante impresión 3D.',7) on conflict(slug) do nothing;
-- Crear bucket público para fotos del catálogo.
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict(id) do update set public=true;
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects for select to anon,authenticated using(bucket_id='product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check(bucket_id='product-images' and exists(select 1 from public.admins a where a.user_id=auth.uid()));
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using(bucket_id='product-images' and exists(select 1 from public.admins a where a.user_id=auth.uid())) with check(bucket_id='product-images' and exists(select 1 from public.admins a where a.user_id=auth.uid()));
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using(bucket_id='product-images' and exists(select 1 from public.admins a where a.user_id=auth.uid()));
-- IMPORTANTE: luego de crear el usuario administrador en Authentication, ejecutar:
-- insert into public.admins(user_id) values('PEGAR-AQUI-EL-UUID-DEL-USUARIO');
