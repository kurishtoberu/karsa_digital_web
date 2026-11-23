-- Karsa Digital Nusantara app hub, phase 1 schema (Postgres / Neon).
-- Only server-side data is lead capture. Demo data lives in the visitor's browser.
-- Access: no public read path. Only the submitLead server action writes (data-layer checks).

create table leads (
  id uuid primary key default gen_random_uuid(),
  client_request_id uuid not null unique,          -- idempotency: double submit = one row
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (phone ~ '^\+62[0-9]{8,13}$'),   -- normalized E.164, Indonesia
  company text,
  employees_range text
    check (employees_range in ('1-10','11-50','51-200','201-500','500+')),
  app_slug text
    check (app_slug in ('inventory','crm','pos','wms','absensi','ringkasin','lainnya')),
  message text check (char_length(message) <= 500),
  source_page text not null,                         -- e.g. /apps/pos/demo
  consent_at timestamptz not null,                   -- UU PDP consent checkbox
  status text not null default 'new'
    check (status in ('new','contacted','qualified','won','lost','spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_created_at_idx on leads (created_at desc);
create index leads_status_idx on leads (status, created_at desc);
create index leads_app_slug_idx on leads (app_slug, created_at desc);
create index leads_email_idx on leads (lower(email));

-- Rate limiting for the public form. IP is stored only as a salted SHA-256 hash.
create table lead_rate_limits (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index lead_rate_limits_ip_time_idx on lead_rate_limits (ip_hash, created_at desc);
-- Rule (enforced in the action): reject when count(*) for ip_hash in the last hour >= 5.
-- Cleanup (inline on insert): delete from lead_rate_limits where created_at < now() - interval '1 day';

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger leads_updated_at before update on leads
  for each row execute function set_updated_at();
