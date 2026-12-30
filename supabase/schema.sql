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

do $$ begin
  alter table public.sites
    add constraint sites_published_version_fk
    foreign key (published_version_id) references public.published_versions (id)
    on delete set null;
exception when duplicate_object then null;
end $$;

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
-- Red de seguridad: si una cuenta se creó antes de ejecutar este esquema,
-- la app puede crear su perfil (solo el suyo, plan free por defecto).
drop policy if exists "perfil propio: crear" on public.profiles;
create policy "perfil propio: crear" on public.profiles
  for insert with check (auth.uid() = id);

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
-- Al republicar (sobre todo si cambia el slug) la app borra las versiones
-- anteriores: sin esto la URL antigua seguiría viva con el contenido viejo.
drop policy if exists "publicadas: borra el dueño" on public.published_versions;
create policy "publicadas: borra el dueño" on public.published_versions
  for delete using (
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

-- ── Endurecimiento de seguridad (v0.3.4) ─────────────────────────────
-- Reejecutar este archivo completo aplica también esta sección.
-- Cierra el acceso directo por la API REST de Supabase saltándose la app:
-- sin esto, un usuario con su sesión podría publicar con plan «pro»,
-- secuestrar el slug de otro insertando una versión más reciente, o
-- crearse el perfil ya como Pro.

-- El perfil solo puede crearse como Free; Pro solo lo concede Stripe (fase 4)
drop policy if exists "perfil propio: crear" on public.profiles;
create policy "perfil propio: crear" on public.profiles
  for insert with check (
    auth.uid() = id and plan = 'free' and stripe_customer_id is null
  );

-- Publicar solo el propio sitio, con su slug y con el plan real del dueño
drop policy if exists "publicadas: escribe el dueño" on public.published_versions;
create policy "publicadas: escribe el dueño" on public.published_versions
  for insert with check (
    exists (
      select 1
      from public.sites s
      join public.profiles p on p.id = s.owner_id
      where s.id = site_id
        and s.owner_id = auth.uid()
        and s.slug = published_versions.slug
        and p.plan = plan_at_publish
    )
  );

-- Tamaño máximo de contenido y slugs reservados, también por API directa
do $$ begin
  alter table public.sites
    add constraint sites_content_size check (pg_column_size(content) <= 3000000);
exception when duplicate_object then null;
end $$;
do $$ begin
  alter table public.published_versions
    add constraint published_content_size check (pg_column_size(content) <= 3000000);
exception when duplicate_object then null;
end $$;
do $$ begin
  alter table public.sites
    add constraint sites_slug_not_reserved check (slug not in (
      'admin','administrador','api','auth','ayuda','blog','crear','cuenta',
      'editor','entrar','habi','licencia','login','mis-sitios','oficial','p',
      'precios','privacidad','registro','soporte','acerca-de','www'
    ));
exception when duplicate_object then null;
end $$;

-- Freno antiabuso: máximo 60 publicaciones por hora y cuenta
create or replace function public.enforce_publish_rate()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  recent int;
begin
  select count(*) into recent
  from public.published_versions pv
  join public.sites s on s.id = pv.site_id
  where s.owner_id = (select owner_id from public.sites where id = new.site_id)
    and pv.created_at > now() - interval '1 hour';
  if recent >= 60 then
    raise exception 'publish_rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
drop trigger if exists published_rate on public.published_versions;
create trigger published_rate
  before insert on public.published_versions
  for each row execute function public.enforce_publish_rate();

-- Imágenes: solo formatos de imagen y máximo 2 MB por archivo.
-- Sin política de lectura pública: las URL públicas siguen funcionando,
-- pero nadie puede listar/enumerar los archivos del bucket.
update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'site-images';
drop policy if exists "imágenes: lectura pública" on storage.objects;

-- ── Fase 4: Stripe y formularios ─────────────────────────────────────
-- Reejecutar este archivo completo aplica también esta sección.

-- Secreto propio del webhook: la única vía que cambia planes.
-- Crea la fila con el mismo valor que la variable HABI_WEBHOOK_SECRET
-- de Vercel (cadena larga y aleatoria, p. ej. generada con un gestor
-- de contraseñas). Sin service_role: el RPC solo puede tocar planes
-- y suscripciones, nada más.
create schema if not exists private;
create table if not exists private.app_secrets (
  name text primary key,
  value text not null
);
revoke all on private.app_secrets from anon, authenticated;

create or replace function public.apply_subscription(
  p_secret text,
  p_user_id uuid,
  p_plan text,
  p_customer_id text,
  p_subscription_id text,
  p_status text,
  p_period_end timestamptz
) returns void language plpgsql security definer set search_path = public, private as $$
declare
  expected text;
begin
  select value into expected from private.app_secrets where name = 'webhook_secret';
  if expected is null or p_secret is null or p_secret <> expected then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  if p_plan not in ('free', 'pro') then
    raise exception 'invalid_plan' using errcode = 'P0001';
  end if;
  insert into public.profiles (id, plan, stripe_customer_id)
  values (p_user_id, p_plan, p_customer_id)
  on conflict (id) do update
    set plan = excluded.plan,
        stripe_customer_id = coalesce(excluded.stripe_customer_id, public.profiles.stripe_customer_id);
  if p_subscription_id is not null then
    insert into public.subscriptions (user_id, stripe_subscription_id, status, current_period_end)
    values (p_user_id, p_subscription_id, p_status, p_period_end)
    on conflict (stripe_subscription_id) do update
      set status = excluded.status,
          current_period_end = excluded.current_period_end,
          updated_at = now();
  end if;
end;
$$;
revoke all on function public.apply_subscription(text, uuid, text, text, text, text, timestamptz) from public;
grant execute on function public.apply_subscription(text, uuid, text, text, text, text, timestamptz) to anon, authenticated;

-- Envío de formularios: solo sitios publicados con plan Pro al publicar,
-- con freno antiabuso por sitio y hora. Devuelve error si no procede.
create or replace function public.submit_form(
  p_slug text,
  p_data jsonb,
  p_consent boolean
) returns void language plpgsql security definer set search_path = public as $$
declare
  target_site uuid;
  recent int;
begin
  if p_consent is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if pg_column_size(p_data) > 20000 then
    raise exception 'too_big' using errcode = 'P0001';
  end if;
  select pv.site_id into target_site
  from public.published_versions pv
  where pv.slug = p_slug and pv.plan_at_publish = 'pro'
  order by pv.created_at desc
  limit 1;
  if target_site is null then
    raise exception 'form_not_available' using errcode = 'P0001';
  end if;
  select count(*) into recent
  from public.form_submissions
  where site_id = target_site and created_at > now() - interval '1 hour';
  if recent >= 30 then
    raise exception 'form_rate_limited' using errcode = 'P0001';
  end if;
  insert into public.form_submissions (site_id, data, consent)
  values (target_site, p_data, true);
end;
$$;
revoke all on function public.submit_form(text, jsonb, boolean) from public;
grant execute on function public.submit_form(text, jsonb, boolean) to anon, authenticated;

-- El dueño puede borrar envíos recibidos
drop policy if exists "envíos: borra el dueño" on public.form_submissions;
create policy "envíos: borra el dueño" on public.form_submissions
  for delete using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

-- ── Endurecimiento de seguridad (v0.5.1) ─────────────────────────────

-- Una dirección publicada pertenece a un solo sitio, la fecha la pone el
-- servidor, los bloques Pro exigen plan Pro y el ritmo de publicación se
-- cuenta en un registro que el usuario no puede borrar.
create schema if not exists private;
create table if not exists private.publish_log (
  owner_id uuid not null,
  created_at timestamptz not null default now()
);
create index if not exists publish_log_idx on private.publish_log (owner_id, created_at);
revoke all on private.publish_log from anon, authenticated;

create or replace function public.enforce_publish_rate()
returns trigger language plpgsql security definer set search_path = public, private as $$
declare
  owner uuid;
  recent int;
begin
  new.created_at := now();

  perform pg_advisory_xact_lock(hashtext('slug:' || new.slug));
  if exists (
    select 1 from public.published_versions
    where slug = new.slug and site_id <> new.site_id
  ) then
    raise exception 'slug_taken' using errcode = '23505';
  end if;

  if new.plan_at_publish <> 'pro' and exists (
    select 1
    from jsonb_array_elements(
      case when jsonb_typeof(new.content -> 'blocks') = 'array'
        then new.content -> 'blocks' else '[]'::jsonb end
    ) b
    where b ->> 'type' in ('formulario', 'mapa', 'calendario', 'pago', 'embed')
  ) then
    raise exception 'pro_required' using errcode = 'P0001';
  end if;

  select owner_id into owner from public.sites where id = new.site_id;
  -- Solo el dueño consume su cupo (un intento ajeno lo rechaza después RLS)
  if owner is not null then
    perform pg_advisory_xact_lock(hashtext('publish:' || owner::text));
    delete from private.publish_log
    where owner_id = owner and created_at < now() - interval '1 hour';
    select count(*) into recent from private.publish_log where owner_id = owner;
    if recent >= 60 then
      raise exception 'publish_rate_limited' using errcode = 'P0001';
    end if;
    insert into private.publish_log (owner_id) values (owner);
  end if;
  return new;
end;
$$;

-- Límite de sitios sin carreras entre peticiones simultáneas
create or replace function public.enforce_site_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  user_plan text;
  max_sites int;
  current_count int;
begin
  perform pg_advisory_xact_lock(hashtext('sites:' || new.owner_id::text));
  select plan into user_plan from public.profiles where id = new.owner_id;
  max_sites := case when user_plan = 'pro' then 25 else 3 end;
  select count(*) into current_count from public.sites where owner_id = new.owner_id;
  if current_count >= max_sites then
    raise exception 'site_limit_reached' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

-- Formularios: la API REST permite llamar a esta función sin pasar por la
-- app, así que la validación tiene que estar aquí.
create or replace function public.submit_form(
  p_slug text,
  p_data jsonb,
  p_consent boolean
) returns void language plpgsql security definer set search_path = public as $$
declare
  target record;
  recent int;
  v_variant text;
  v_name text;
  v_email text;
  v_message text;
begin
  if p_consent is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 20000
     or exists (
       select 1 from jsonb_each(p_data) e
       where e.key in ('variant', 'blockId', 'name', 'email', 'message')
         and jsonb_typeof(e.value) <> 'string'
     ) then
    raise exception 'invalid_data' using errcode = 'P0001';
  end if;
  v_variant := case when p_data ->> 'variant' = 'newsletter' then 'newsletter' else 'contacto' end;
  v_name := btrim(coalesce(p_data ->> 'name', ''));
  v_email := btrim(coalesce(p_data ->> 'email', ''));
  v_message := btrim(coalesce(p_data ->> 'message', ''));
  if length(v_email) > 200 or v_email !~ '^[^[:space:]@?&#%<>"]+@[^[:space:]@?&#%<>"]+\.[^[:space:]@?&#%<>"]+$'
     or length(v_name) > 120 or length(v_message) > 3000
     or length(coalesce(p_data ->> 'blockId', '')) > 40
     or (v_variant = 'contacto' and (v_name = '' or v_message = '')) then
    raise exception 'invalid_data' using errcode = 'P0001';
  end if;

  select pv.site_id, pv.plan_at_publish, pv.content into target
  from public.published_versions pv
  where pv.slug = p_slug
  order by pv.created_at desc
  limit 1;
  if target.site_id is null or target.plan_at_publish <> 'pro'
     or not coalesce(target.content -> 'blocks' @> '[{"type":"formulario"}]'::jsonb, false) then
    raise exception 'form_not_available' using errcode = 'P0001';
  end if;

  perform pg_advisory_xact_lock(hashtext('form:' || target.site_id::text));
  select count(*) into recent
  from public.form_submissions
  where site_id = target.site_id and created_at > now() - interval '1 hour';
  if recent >= 30 then
    raise exception 'form_rate_limited' using errcode = 'P0001';
  end if;
  insert into public.form_submissions (site_id, data, consent)
  values (target.site_id, jsonb_build_object(
    'variant', v_variant, 'blockId', coalesce(p_data ->> 'blockId', ''),
    'name', v_name, 'email', v_email, 'message', v_message), true);
end;
$$;

-- Cuota de imágenes por cuenta (500 archivos de 2 MB como máximo)
create or replace function public.my_image_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects
  where bucket_id = 'site-images' and name like auth.uid()::text || '/%';
$$;
revoke all on function public.my_image_count() from public;
grant execute on function public.my_image_count() to authenticated;

drop policy if exists "imágenes: sube el dueño" on storage.objects;
create policy "imágenes: sube el dueño" on storage.objects
  for insert with check (
    bucket_id = 'site-images'
    and auth.uid()::text = (storage.foldername(name))[1]
    and public.my_image_count() < 500
  );

-- Dominios (aún sin uso): el usuario no puede crearlos ni marcarlos como
-- verificados; eso deberá hacerlo el servidor cuando exista la función.
drop policy if exists "dominios: dueño" on public.domains;
drop policy if exists "dominios: lee el dueño" on public.domains;
create policy "dominios: lee el dueño" on public.domains
  for select using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );
drop policy if exists "dominios: borra el dueño" on public.domains;
create policy "dominios: borra el dueño" on public.domains
  for delete using (
    exists (select 1 from public.sites s where s.id = site_id and s.owner_id = auth.uid())
  );

-- Stripe no garantiza el orden de los eventos: una suscripción cancelada no
-- puede volver a activarse por un evento antiguo reintentado.
create or replace function public.apply_subscription(
  p_secret text,
  p_user_id uuid,
  p_plan text,
  p_customer_id text,
  p_subscription_id text,
  p_status text,
  p_period_end timestamptz
) returns void language plpgsql security definer set search_path = public, private as $$
declare
  expected text;
begin
  select value into expected from private.app_secrets where name = 'webhook_secret';
  if expected is null or p_secret is null or p_secret <> expected then
    raise exception 'unauthorized' using errcode = '42501';
  end if;
  if p_plan not in ('free', 'pro') then
    raise exception 'invalid_plan' using errcode = 'P0001';
  end if;
  if p_status <> 'canceled' and exists (
    select 1 from public.subscriptions
    where stripe_subscription_id = p_subscription_id and status = 'canceled'
  ) then
    return;
  end if;
  insert into public.profiles (id, plan, stripe_customer_id)
  values (p_user_id, p_plan, p_customer_id)
  on conflict (id) do update
    set plan = excluded.plan,
        stripe_customer_id = coalesce(excluded.stripe_customer_id, public.profiles.stripe_customer_id);
  if p_subscription_id is not null then
    insert into public.subscriptions (user_id, stripe_subscription_id, status, current_period_end)
    values (p_user_id, p_subscription_id, p_status, p_period_end)
    on conflict (stripe_subscription_id) do update
      set status = excluded.status,
          current_period_end = excluded.current_period_end,
          updated_at = now();
  end if;
end;
$$;
