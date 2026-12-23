-- Habi · esquema de base de datos (fases 3-5)
-- Ejecutar una sola vez en Supabase → SQL Editor. Cuenta gratuita.
-- Seguridad: RLS en todas las tablas; la app no usa clave service_role.

create extension if not exists pgcrypto;

-- Usuarios (perfil y plan; la identidad vive en auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

-- Sitios (borrador editable por su dueño)
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null default 'Mi sitio',
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{2,59}$'),
  template_id text not null default 'taller',
  status text not null default 'draft' check (status in ('draft', 'published')),
  content jsonb not null,
  published_version_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sites_owner_idx on public.sites (owner_id);

-- Versiones publicadas (lo único legible sin cuenta)
create table if not exists public.published_versions (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  slug text not null,
  content jsonb not null,
  plan_at_publish text not null default 'free' check (plan_at_publish in ('free', 'pro')),
  created_at timestamptz not null default now()
);
create index if not exists published_slug_idx on public.published_versions (slug, created_at desc);

alter table public.sites
  add constraint sites_published_version_fk
  foreign key (published_version_id) references public.published_versions (id)
  on delete set null;

-- Plantillas (catálogo; hoy viven en el código, tabla lista para la fase 4)
create table if not exists public.templates (
  id text primary key,
  name text not null,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Envíos de formularios (fase 4)
create table if not exists public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  data jsonb not null,
  consent boolean not null default false,
  created_at timestamptz not null default now()
);

-- Dominios personalizados (fase 5)
create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  domain text not null unique,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- Suscripciones Stripe (fase 4)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_subscription_id text unique,
  status text not null default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Perfil automático al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Límite de sitios por plan, validado en la base de datos (Free 3, Pro 25)
create or replace function public.enforce_site_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  user_plan text;
  max_sites int;
  current_count int;
begin
  select plan into user_plan from public.profiles where id = new.owner_id;
  max_sites := case when user_plan = 'pro' then 25 else 3 end;
  select count(*) into current_count from public.sites where owner_id = new.owner_id;
  if current_count >= max_sites then
    raise exception 'site_limit_reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
drop trigger if exists sites_limit on public.sites;
create trigger sites_limit
  before insert on public.sites
  for each row execute function public.enforce_site_limit();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists sites_touch on public.sites;
create trigger sites_touch before update on public.sites
  for each row execute function public.touch_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.published_versions enable row level security;
alter table public.templates enable row level security;
alter table public.form_submissions enable row level security;
alter table public.domains enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "perfil propio: leer" on public.profiles;
create policy "perfil propio: leer" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "sitios propios: todo" on public.sites;
create policy "sitios propios: todo" on public.sites
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Las versiones publicadas las lee cualquiera; las escribe el dueño del sitio
drop policy if exists "publicadas: lectura pública" on public.published_versions;
create policy "publicadas: lectura pública" on public.published_versions
  for select using (true);
drop policy if exists "publicadas: escribe el dueño" on public.published_versions;
create policy "publicadas: escribe el dueño" on public.published_versions
  for insert with check (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

drop policy if exists "plantillas: lectura pública" on public.templates;
create policy "plantillas: lectura pública" on public.templates
  for select using (true);

drop policy if exists "envíos: lee el dueño" on public.form_submissions;
create policy "envíos: lee el dueño" on public.form_submissions
  for select using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

drop policy if exists "dominios: dueño" on public.domains;
create policy "dominios: dueño" on public.domains
  for all using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

drop policy if exists "suscripción propia: leer" on public.subscriptions;
create policy "suscripción propia: leer" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Almacenamiento de imágenes: bucket público de lectura, escritura del dueño
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "imágenes: lectura pública" on storage.objects;
create policy "imágenes: lectura pública" on storage.objects
  for select using (bucket_id = 'site-images');
drop policy if exists "imágenes: sube el dueño" on storage.objects;
create policy "imágenes: sube el dueño" on storage.objects
  for insert with check (
    bucket_id = 'site-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
drop policy if exists "imágenes: borra el dueño" on storage.objects;
create policy "imágenes: borra el dueño" on storage.objects
  for delete using (
    bucket_id = 'site-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
