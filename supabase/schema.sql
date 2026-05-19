create extension if not exists pgcrypto;

create table if not exists public.collections (
  id text primary key,
  name text not null,
  slug text not null unique,
  description text not null,
  hero_image text not null,
  published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  price integer not null check (price > 0),
  category text not null,
  collection_id text not null references public.collections(id) on delete restrict,
  description text not null,
  details_json jsonb not null default '[]'::jsonb,
  size_guide text not null,
  sizes_json jsonb not null default '[]'::jsonb,
  gallery_json jsonb not null default '[]'::jsonb,
  tag text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.orders (
  id text primary key,
  stripe_session_id text unique,
  status text not null,
  payment_status text not null,
  subtotal integer not null default 0,
  shipping_fee integer not null default 0,
  total integer not null default 0,
  items_json jsonb not null default '[]'::jsonb,
  customer_json jsonb not null default '{}'::jsonb,
  email_sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.site_settings (
  id text primary key default 'default',
  contact_email text not null,
  contact_phone text not null,
  contact_address text not null,
  newsletter_heading text not null,
  newsletter_description text not null,
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;
alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Public collections are readable" on public.collections;
create policy "Public collections are readable"
on public.collections
for select
using (published = true);

drop policy if exists "Public products are readable" on public.products;
create policy "Public products are readable"
on public.products
for select
using (published = true);

drop policy if exists "Service role manages collections" on public.collections;
create policy "Service role manages collections"
on public.collections
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "Service role manages products" on public.products;
create policy "Service role manages products"
on public.products
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "Service role manages orders" on public.orders;
create policy "Service role manages orders"
on public.orders
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "Service role manages site settings" on public.site_settings;
create policy "Service role manages site settings"
on public.site_settings
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

drop policy if exists "Service role manages newsletter subscribers" on public.newsletter_subscribers;
create policy "Service role manages newsletter subscribers"
on public.newsletter_subscribers
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');
