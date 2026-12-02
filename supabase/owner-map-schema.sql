-- ASGARI HOME: private exact property locations and public approximate locations.
-- Review and apply only after backing up the production database.

create schema if not exists private;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create table if not exists public.owners (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.owners enable row level security;

alter table public.public_listings
  add column if not exists owner_id uuid references public.owners(id) on delete set null,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists full_address text,
  add column if not exists public_latitude double precision,
  add column if not exists public_longitude double precision;

-- Exact coordinates are moved to a separately protected table.
create table if not exists public.admin_property_locations (
  listing_id text primary key,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  full_address text,
  constraint admin_property_locations_coordinate_pair_check check ((latitude is null) = (longitude is null)),
  updated_at timestamptz not null default now()
);

alter table public.admin_property_locations enable row level security;
revoke all on table public.admin_property_locations from anon, authenticated;
grant select, insert, update, delete on table public.admin_property_locations to authenticated;

drop policy if exists "Admins can manage exact property locations" on public.admin_property_locations;
create policy "Admins can manage exact property locations"
  on public.admin_property_locations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Preserve existing exact coordinates before removing them from the public table.
insert into public.admin_property_locations (listing_id, latitude, longitude, full_address)
select id::text, latitude, longitude, full_address
from public.public_listings
where (latitude is not null and longitude is not null) or nullif(btrim(full_address), '') is not null
on conflict (listing_id) do update
set latitude = coalesce(excluded.latitude, public.admin_property_locations.latitude),
    longitude = coalesce(excluded.longitude, public.admin_property_locations.longitude),
    full_address = coalesce(nullif(btrim(excluded.full_address), ''), public.admin_property_locations.full_address),
    updated_at = now();

-- Publish only a coarse location (two decimal places, roughly kilometre-scale).
update public.public_listings
set public_latitude = round(latitude::numeric, 2)::double precision,
    public_longitude = round(longitude::numeric, 2)::double precision
where latitude is not null and longitude is not null;

-- Keep legacy columns for older app builds, but never expose exact location through them.
update public.public_listings
set latitude = public_latitude,
    longitude = public_longitude,
    full_address = null;

create or replace function private.sanitize_public_listing_location()
returns trigger
language plpgsql
set search_path = ''
as $sanitize$
begin
  if new.public_latitude is not null and new.public_longitude is not null then
    new.public_latitude := pg_catalog.round(new.public_latitude::numeric, 2)::double precision;
    new.public_longitude := pg_catalog.round(new.public_longitude::numeric, 2)::double precision;
  elsif new.latitude is not null and new.longitude is not null then
    new.public_latitude := pg_catalog.round(new.latitude::numeric, 2)::double precision;
    new.public_longitude := pg_catalog.round(new.longitude::numeric, 2)::double precision;
  end if;

  new.latitude := new.public_latitude;
  new.longitude := new.public_longitude;
  new.full_address := null;
  return new;
end;
$sanitize$;

drop trigger if exists public_listings_sanitize_location on public.public_listings;
create trigger public_listings_sanitize_location
before insert or update of latitude, longitude, full_address, public_latitude, public_longitude
on public.public_listings
for each row execute function private.sanitize_public_listing_location();

alter table public.public_listings
  drop constraint if exists public_listings_public_latitude_range_check,
  drop constraint if exists public_listings_public_longitude_range_check,
  drop constraint if exists public_listings_public_location_pair_check,
  add constraint public_listings_public_latitude_range_check
    check (public_latitude is null or public_latitude between -90 and 90),
  add constraint public_listings_public_longitude_range_check
    check (public_longitude is null or public_longitude between -180 and 180),
  add constraint public_listings_public_location_pair_check
    check ((public_latitude is null) = (public_longitude is null));

create index if not exists public_listings_public_location_idx
  on public.public_listings(public_latitude, public_longitude)
  where is_published = true and public_latitude is not null and public_longitude is not null;

create index if not exists public_listings_owner_id_idx
  on public.public_listings(owner_id);

-- Owner contact details remain administrator-only.
alter table public.owners enable row level security;
revoke all on table public.owners from anon;
grant select, insert, update, delete on table public.owners to authenticated;

drop policy if exists "Public can view owners" on public.owners;
drop policy if exists "Anyone can read owners" on public.owners;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'owners'
      and policyname = 'Admins can manage owners'
  ) then
    execute 'create policy "Admins can manage owners" on public.owners for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))';
  end if;
end
$$;

comment on table public.admin_property_locations is
  'Exact property coordinates. RLS permits access only to authenticated ASGARI HOME administrators.';
comment on column public.public_listings.public_latitude is
  'Approximate public map latitude; never store exact coordinates here.';
comment on column public.public_listings.public_longitude is
  'Approximate public map longitude; never store exact coordinates here.';
