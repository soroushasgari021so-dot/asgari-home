-- Restrict anonymous listing reads to the exact public projection.
-- Authenticated users retain table-level SELECT, but RLS below permits
-- listing rows only to verified administrators.
begin;

-- Remove both historical public-read policies. A policy targeting PUBLIC or
-- authenticated would let signed-in non-admin users see private columns.
drop policy if exists "Public can view published listings" on public.public_listings;
drop policy if exists "public_read_published_listings" on public.public_listings;
drop policy if exists "anon_read_published_listings" on public.public_listings;

-- Remove inherited/table-wide and any column-level SELECT grants from PUBLIC
-- and anon before granting the narrow public projection.
revoke select on table public.public_listings from public, anon;

do $$
declare
  column_record record;
begin
  for column_record in
    select column_name
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_listings'
  loop
    execute format(
      'revoke select (%I) on table public.public_listings from public, anon',
      column_record.column_name
    );
  end loop;
end
$$;

grant select (
  id,
  property_id,
  title,
  property_type,
  deal_type,
  area_m2,
  bedrooms,
  price,
  mortgage,
  monthly_rent,
  description,
  is_published,
  created_at,
  floor_number,
  deposit_amount,
  sale_price,
  area,
  category,
  neighborhood,
  display_price,
  image_urls,
  parking_type,
  storage_status,
  document_status,
  elevator_status,
  view_count,
  file_code,
  public_latitude,
  public_longitude
) on table public.public_listings to anon;

-- Anonymous visitors can see published rows only. Authenticated users who are
-- not admins have no SELECT policy; administrator policies remain unchanged.
create policy anon_read_published_listings
  on public.public_listings
  for select
  to anon
  using (is_published is true);

-- Fail the migration if a sensitive column remains readable anonymously or
-- if the authenticated administrator data path loses its table grant.
do $$
begin
  if has_table_privilege('anon', 'public.public_listings', 'SELECT') then
    raise exception 'Anonymous table-level SELECT is still enabled on public_listings';
  end if;

  if has_column_privilege('anon', 'public.public_listings', 'latitude', 'SELECT')
     or has_column_privilege('anon', 'public.public_listings', 'longitude', 'SELECT')
     or has_column_privilege('anon', 'public.public_listings', 'full_address', 'SELECT')
     or has_column_privilege('anon', 'public.public_listings', 'owner_id', 'SELECT') then
    raise exception 'A private public_listings column is still readable by anon';
  end if;

  if not has_column_privilege('anon', 'public.public_listings', 'area_m2', 'SELECT')
     or not has_column_privilege('anon', 'public.public_listings', 'property_id', 'SELECT')
     or not has_column_privilege('anon', 'public.public_listings', 'public_latitude', 'SELECT')
     or not has_column_privilege('anon', 'public.public_listings', 'public_longitude', 'SELECT')
     or not has_column_privilege('anon', 'public.public_listings', 'neighborhood', 'SELECT') then
    raise exception 'The safe public listing projection is missing required column grants';
  end if;

  if not has_table_privilege('authenticated', 'public.public_listings', 'SELECT') then
    raise exception 'Authenticated administrator SELECT grant was unexpectedly removed';
  end if;
end
$$;

commit;
