-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text default 'user' check (role in ('user', 'admin', 'owner')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Stripe customers (synced via webhook)
create table public.stripe_customers (
  id uuid references auth.users on delete cascade primary key,
  stripe_customer_id text unique not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Subscriptions (synced via webhook)
create table public.subscriptions (
  id uuid references auth.users on delete cascade primary key,
  stripe_subscription_id text unique,
  stripe_price_id text,
  stripe_current_period_end timestamptz,
  stripe_cancel_at_period_end boolean default false,
  status text check (status in ('active', 'past_due', 'canceled', 'incomplete', 'trialing')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Products (synced from Stripe)
create table public.products (
  id text primary key, -- Stripe product ID
  active boolean default true,
  name text not null,
  description text,
  image text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Prices (synced from Stripe)
create table public.prices (
  id text primary key, -- Stripe price ID
  product_id text references public.products(id),
  active boolean default true,
  currency text default 'usd',
  type text check (type in ('recurring', 'one_time')),
  interval text check (interval in ('month', 'year', 'week', 'day')),
  interval_count integer default 1,
  unit_amount integer, -- in cents
  trial_period_days integer default 0,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.stripe_customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.products enable row level security;
alter table public.prices enable row level security;

-- RLS Policies
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can view own subscription" on public.subscriptions
  for select using (auth.uid() = id);

create policy "Public can view active products" on public.products
  for select using (active = true);

create policy "Public can view active prices" on public.prices
  for select using (active = true);

-- Service role bypasses RLS (for webhooks)

-- Create updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger stripe_customers_updated_at
  before update on public.stripe_customers
  for each row execute procedure public.handle_updated_at();

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute procedure public.handle_updated_at();

create trigger products_updated_at
  before update on public.products
  for each row execute procedure public.handle_updated_at();

create trigger prices_updated_at
  before update on public.prices
  for each row execute procedure public.handle_updated_at();

-- Create storage bucket for avatars
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

-- Storage policies for avatars
create policy "Avatar images are publicly accessible" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "Users can upload their own avatar" on storage.objects
  for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update their own avatar" on storage.objects
  for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own avatar" on storage.objects
  for delete using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);