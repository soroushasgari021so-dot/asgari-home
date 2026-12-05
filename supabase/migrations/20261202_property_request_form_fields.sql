-- Extend customer property requests with applicant role and a private map pin.
-- Existing requests remain valid because all new columns are nullable.

alter table public.property_requests
  add column if not exists applicant_role text,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

alter table public.property_requests
  add constraint property_requests_applicant_role_check
    check (applicant_role is null or applicant_role in ('مالک', 'مستاجر')),
  add constraint property_requests_location_pair_check
    check ((latitude is null and longitude is null) or (latitude is not null and longitude is not null)),
  add constraint property_requests_latitude_range_check
    check (latitude is null or latitude between -90 and 90),
  add constraint property_requests_longitude_range_check
    check (longitude is null or longitude between -180 and 180);

comment on column public.property_requests.applicant_role is
  'Applicant relationship to the property: owner (مالک) or tenant (مستاجر).';
comment on column public.property_requests.latitude is
  'Exact map pin supplied with the private property request; visible to administrators only through existing RLS.';
comment on column public.property_requests.longitude is
  'Exact map pin supplied with the private property request; visible to administrators only through existing RLS.';
