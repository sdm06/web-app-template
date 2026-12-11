-- Initial schema for the SaaS boilerplate.
-- Apply with `npx supabase db push` (linked project) or `npx supabase db reset` (local).

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin', 'owner')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Stripe customers (synced via webhook)
create table public.stripe_customers (
  id uuid references auth.users on delete cascade primary key,
  stripe_customer_id text unique not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Subscriptions (synced via webhook)
create table public.subscriptions (
  id uuid references auth.users on delete cascade primary key,
  stripe_subscription_id text unique,
  stripe_price_id text,
  stripe_current_period_end timestamptz,
  stripe_cancel_at_period_end boolean not null default false,
  status text not null default 'inactive' check (
    status in (
      'active',
      'past_due',
      'canceled',
      'incomplete',
      'incomplete_expired',
      'trialing',
      'unpaid',
      'paused',
      'inactive'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Products (synced from Stripe)
create table public.products (
  id text primary key,
  active boolean not null default true,
  name text not null,
  description text,
  image text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prices (synced from Stripe)
create table public.prices (
  id text primary key,
  product_id text references public.products(id) on delete cascade,
  active boolean not null default true,
  currency text not null default 'usd',
  type text not null check (type in ('recurring', 'one_time')),
  interval text check (interval in ('month', 'year', 'week', 'day')),
  interval_count integer not null default 1,
  unit_amount integer,
  trial_period_days integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stripe_customers_customer_id_idx on public.stripe_customers (stripe_customer_id);
create index subscriptions_subscription_id_idx on public.subscriptions (stripe_subscription_id);
create index subscriptions_price_id_idx on public.subscriptions (stripe_price_id);
create index prices_product_id_idx on public.prices (product_id);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.stripe_customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.products enable row level security;
alter table public.prices enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can view own Stripe customer"
  on public.stripe_customers for select
  using (auth.uid() = id);

create policy "Users can insert own Stripe customer"
  on public.stripe_customers for insert
  with check (auth.uid() = id);

create policy "Users can update own Stripe customer"
  on public.stripe_customers for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can view own subscription"
  on public.subscriptions for select
  using (auth.uid() = id);

create policy "Public can view active products"
  on public.products for select
  using (active = true);

create policy "Public can view active prices"
  on public.prices for select
  using (active = true);

-- updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger stripe_customers_updated_at
  before update on public.stripe_customers
  for each row execute function public.handle_updated_at();

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.handle_updated_at();

create trigger products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

create trigger prices_updated_at
  before update on public.prices
  for each row execute function public.handle_updated_at();

-- Create a profile whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url',
    'user'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Avatars bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
