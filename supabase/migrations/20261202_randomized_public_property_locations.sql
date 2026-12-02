-- Preserve randomized sub-degree coordinates when they are written by the
-- trusted admin_property_locations trigger. Direct/legacy writes still get
-- reduced to 2 decimal places before becoming customer-visible.
create or replace function private.sanitize_public_listing_location()
returns trigger
language plpgsql
set search_path = ''
as $sanitize$
begin
  if pg_catalog.pg_trigger_depth() <= 1 then
    if new.public_latitude is not null and new.public_longitude is not null then
      new.public_latitude := pg_catalog.round(new.public_latitude::numeric, 2)::double precision;
      new.public_longitude := pg_catalog.round(new.public_longitude::numeric, 2)::double precision;
    elsif new.latitude is not null and new.longitude is not null then
      new.public_latitude := pg_catalog.round(new.latitude::numeric, 2)::double precision;
      new.public_longitude := pg_catalog.round(new.longitude::numeric, 2)::double precision;
    end if;
  end if;

  new.latitude := new.public_latitude;
  new.longitude := new.public_longitude;
  new.full_address := null;
  return new;
end;
$sanitize$;

-- ASGARI HOME: publish a stable randomized point inside a 250m-diameter circle.
-- Exact coordinates remain in admin_property_locations. Apply to production only after review/approval.

create or replace function private.sanitize_public_listing_location()
returns trigger
language plpgsql
set search_path = ''
as $sanitize$
begin
  -- New app versions write public coordinates only through the protected
  -- admin_property_locations trigger. Legacy clients may still write the
  -- old latitude/longitude columns; those values are reduced to kilometre-scale.
  if new.public_latitude is null or new.public_longitude is null then
    if new.latitude is not null and new.longitude is not null then
      new.public_latitude := pg_catalog.round(new.latitude::numeric, 2)::double precision;
      new.public_longitude := pg_catalog.round(new.longitude::numeric, 2)::double precision;
    end if;
  end if;

  new.latitude := new.public_latitude;
  new.longitude := new.public_longitude;
  new.full_address := null;
  return new;
end;
$sanitize$;

create or replace function private.refresh_randomized_public_location()
returns trigger
language plpgsql
security definer
set search_path = ''
as $approx$
declare
  v_angle double precision;
  v_distance double precision;
  v_public_latitude double precision;
  v_public_longitude double precision;
begin
  if new.latitude is null or new.longitude is null then
    update public.public_listings
       set public_latitude = null,
           public_longitude = null
     where id::text = new.listing_id;
    return new;
  end if;

  -- Uniformly sample the annulus from 25m to 125m around the exact point.
  -- This guarantees a non-identical point while staying inside the requested
  -- 250m-diameter privacy circle. The generated point is persisted, so it is
  -- stable across customer map loads and coordinate-copy requests.
  v_angle := pg_catalog.random() * 2 * pg_catalog.pi();
  v_distance := pg_catalog.sqrt(
    25 * 25 + pg_catalog.random() * (125 * 125 - 25 * 25)
  );

  v_public_latitude :=
    new.latitude + (v_distance * pg_catalog.cos(v_angle)) / 111320.0;
  v_public_longitude :=
    new.longitude + (v_distance * pg_catalog.sin(v_angle)) /
      (111320.0 * pg_catalog.cos(pg_catalog.radians(new.latitude)));

  update public.public_listings
     set public_latitude = v_public_latitude,
         public_longitude = v_public_longitude
   where id::text = new.listing_id;

  return new;
end;
$approx$;

revoke all on function private.refresh_randomized_public_location() from public, anon, authenticated;

drop trigger if exists admin_property_locations_randomize_public_point
  on public.admin_property_locations;
create trigger admin_property_locations_randomize_public_point
after insert or update of latitude, longitude
on public.admin_property_locations
for each row
execute function private.refresh_randomized_public_location();

-- Regenerate all existing customer-facing points from protected exact locations.
-- This also replaces the old rounded-to-2-decimal public coordinates.
update public.admin_property_locations
   set latitude = latitude
 where latitude is not null and longitude is not null;

-- Ensure records without exact coordinates do not retain an old public pin.
update public.public_listings p
   set public_latitude = null,
       public_longitude = null
 where not exists (
   select 1
     from public.admin_property_locations a
    where a.listing_id = p.id::text
      and a.latitude is not null
      and a.longitude is not null
 );
