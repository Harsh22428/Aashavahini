-- Aashavahini Foundation — run in the Supabase SQL editor.
-- Safe to re-run: every statement is idempotent, so it also upgrades an older install.
-- The website writes with the service-role key (server-side only); RLS blocks public access.

-- ───────────────────────── Form submissions ─────────────────────────
create table if not exists submissions (
  id          bigint generated always as identity primary key,
  reference   text unique not null,          -- e.g. ASV-VOL-7K2QD
  form_type   text not null,                 -- volunteer, csr-partner, contact, ...
  name        text,
  email       text,
  mobile      text,
  city        text,
  data        jsonb not null,                -- full validated form payload
  status      text not null default 'new',   -- new → reviewing → approved / contacted / closed
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists submissions_form_type_idx on submissions (form_type, created_at desc);

-- ───────────────────────── Donations (= payments) ─────────────────────────
create table if not exists donations (
  id                bigint generated always as identity primary key,
  reference         text unique not null,    -- e.g. ASV-DON-7K2QD
  support           text not null,           -- program slug or most-needed
  need              text,                    -- sponsor-a-need slug
  frequency         text not null check (frequency in ('one-time','monthly')),
  amount            integer not null check (amount > 0),  -- INR, always set by the server
  name              text not null,
  email             text not null,
  mobile            text not null,
  city_state        text,
  pan               text,
  address           text,
  updates_consent   boolean not null default false,
  status            text not null default 'pending',
  gateway_order_id  text,
  gateway_payment_id text,
  created_at        timestamptz not null default now()
);

-- Upgrade from the first version (status 'pending_payment', no gateway column).
update donations set status = 'pending' where status = 'pending_payment';
update donations set status = 'success' where status = 'paid';
alter table donations alter column status set default 'pending';
alter table donations drop constraint if exists donations_status_check;
alter table donations add constraint donations_status_check check (status in ('pending','success','failed'));

-- Which gateway took the payment. A real gateway (Razorpay) can be added later.
alter table donations add column if not exists gateway text not null default 'qr_code';
alter table donations drop constraint if exists donations_gateway_check;
alter table donations add constraint donations_gateway_check check (gateway in ('razorpay','qr_code'));
-- Donors have no login: their browser holds a random token; only its SHA-256 hash is stored.
alter table donations add column if not exists access_token_hash text;

create index if not exists donations_status_idx  on donations (status);
create index if not exists donations_gateway_idx on donations (gateway);

-- ───────────────────────── Manual UPI QR payments ─────────────────────────
-- QR-specific state lives in a child table so `donations` stays gateway-agnostic.
create table if not exists qr_payment_details (
  id                bigint generated always as identity primary key,
  payment_id        bigint not null unique references donations(id) on delete cascade,
  upi_id            text not null,
  expiry_at         timestamptz not null,    -- deadline for the donor to submit proof
  utr_submitted     text,
  screenshot_path   text,                    -- path inside the private bucket, never a public URL
  submitted_at      timestamptz,
  paid_at           timestamptz,             -- when the donor says they paid
  verified_by       text,                    -- admin who verified (single shared admin login)
  verified_at       timestamptz,
  rejected_at       timestamptz,
  rejection_reason  text,
  admin_notes       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- A UTR may back only one active payment. Rejected UTRs are released.
create unique index if not exists qr_active_utr_idx
  on qr_payment_details (lower(utr_submitted))
  where utr_submitted is not null and rejected_at is null;
create index if not exists qr_expiry_idx    on qr_payment_details (expiry_at);
create index if not exists qr_paid_at_idx   on qr_payment_details (paid_at);
create index if not exists qr_submitted_idx on qr_payment_details (submitted_at);

-- Idempotent fulfillment (confirmation email to the donor): one row per payment.
create table if not exists payment_activations (
  payment_id        bigint primary key references donations(id) on delete cascade,
  status            text not null check (status in ('pending','success','failed')),
  attempt_count     int not null default 0,
  last_error        text,
  first_attempt_at  timestamptz not null default now(),
  last_attempt_at   timestamptz not null default now(),
  succeeded_at      timestamptz
);

-- Audit log of admin actions on payments.
create table if not exists admin_audit_log (
  id          bigint generated always as identity primary key,
  actor       text not null,
  action      text not null,                 -- verify_qr_payment, reject_qr_payment, retry_activation
  payment_id  bigint references donations(id) on delete set null,
  details     jsonb,
  created_at  timestamptz not null default now()
);

-- ───────────────────────── Row-level security ─────────────────────────
-- No policies are created: anon/authenticated roles get no access at all.
-- Only the server (service-role key) reads and writes these tables.
alter table submissions         enable row level security;
alter table donations           enable row level security;
alter table qr_payment_details  enable row level security;
alter table payment_activations enable row level security;
alter table admin_audit_log     enable row level security;

-- ───────────────────────── Storage ─────────────────────────
-- PRIVATE bucket for payment screenshots (3 MB, images only). Served via short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-screenshots', 'payment-screenshots', false, 3145728, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
