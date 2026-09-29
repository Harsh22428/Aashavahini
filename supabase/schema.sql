-- Aashavahini Foundation — run in the Supabase SQL editor.
-- The website writes with the service-role key (server-side only); RLS blocks public access.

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

create table if not exists donations (
  id                bigint generated always as identity primary key,
  reference         text unique not null,    -- e.g. ASV-DON-7K2QD
  support           text not null,           -- program slug or most-needed
  need              text,                    -- sponsor-a-need slug
  frequency         text not null check (frequency in ('one-time','monthly')),
  amount            integer not null check (amount > 0),  -- INR
  name              text not null,
  email             text not null,
  mobile            text not null,
  city_state        text,
  pan               text,
  address           text,
  updates_consent   boolean not null default false,
  status            text not null default 'pending_payment', -- pending_payment → paid / failed
  gateway_order_id  text,
  gateway_payment_id text,
  created_at        timestamptz not null default now()
);

alter table submissions enable row level security;
alter table donations  enable row level security;
