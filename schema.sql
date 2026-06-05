-- BookHive Malawi — Supabase Database Schema
-- Run this in the Supabase SQL editor to set up all required tables

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ─── Users (mirrors auth.users) ──────────────────────────────────────────────
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text unique not null,
  full_name   text,
  avatar_url  text,
  role        text not null default 'seller' check (role in ('buyer','seller','admin')),
  status      text not null default 'active' check (status in ('active','banned','suspended')),
  created_at  timestamptz default now()
);

-- Auto-create user row on sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    case when new.email = 'kambirinyawellington@gmail.com' then 'admin' else 'seller' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Categories ───────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  slug        text unique not null,
  icon        text default 'book',
  visible     boolean default true,
  created_at  timestamptz default now()
);

-- Seed default categories
insert into public.categories (name, slug, icon) values
  ('Fiction',      'fiction',    'book-2'),
  ('Non-Fiction',  'nonfiction', 'bulb'),
  ('Academic',     'academic',   'school'),
  ('Children',     'children',   'mood-smile'),
  ('Business',     'business',   'briefcase'),
  ('Religion',     'religion',   'heart'),
  ('Science',      'science',    'microscope'),
  ('History',      'history',    'clock-history'),
  ('Technology',   'technology', 'cpu'),
  ('Health',       'health',     'heartbeat'),
  ('Politics',     'politics',   'flag'),
  ('Arts',         'arts',       'palette')
on conflict (slug) do nothing;

-- ─── Books ────────────────────────────────────────────────────────────────────
create table if not exists public.books (
  id               uuid primary key default uuid_generate_v4(),
  seller_id        uuid references public.users(id) on delete cascade not null,
  category_id      uuid references public.categories(id) on delete set null,
  title            text not null,
  author           text,
  isbn             text,
  description      text,
  cover_url        text,
  pdf_url          text,
  preview_url      text,
  format           text not null default 'digital' check (format in ('digital','physical','both')),
  price            numeric(12,2) not null default 0,
  status           text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  featured         boolean default false,
  bestseller       boolean default false,
  average_rating   numeric(3,2) default 0,
  review_count     int default 0,
  total_sales      int default 0,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- ─── Orders ───────────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id                 uuid primary key default uuid_generate_v4(),
  buyer_id           uuid references public.users(id) on delete set null,
  total_amount       numeric(12,2) not null,
  platform_fee       numeric(12,2) default 0,
  status             text not null default 'pending' check (status in ('pending','completed','refunded','cancelled')),
  payment_reference  text unique,
  created_at         timestamptz default now()
);

-- ─── Order Items ─────────────────────────────────────────────────────────────
create table if not exists public.order_items (
  id                uuid primary key default uuid_generate_v4(),
  order_id          uuid references public.orders(id) on delete cascade not null,
  book_id           uuid references public.books(id) on delete set null,
  seller_id         uuid references public.users(id) on delete set null,
  price             numeric(12,2) not null,
  commission_amount numeric(12,2) default 0,
  format            text default 'digital',
  created_at        timestamptz default now()
);

-- ─── Reviews ──────────────────────────────────────────────────────────────────
create table if not exists public.reviews (
  id         uuid primary key default uuid_generate_v4(),
  book_id    uuid references public.books(id) on delete cascade not null,
  user_id    uuid references public.users(id) on delete cascade not null,
  rating     int not null check (rating between 1 and 5),
  comment    text,
  created_at timestamptz default now(),
  unique(book_id, user_id)
);

-- Update average_rating after each review
create or replace function public.update_book_rating()
returns trigger as $$
begin
  update public.books
  set
    average_rating = (select avg(rating) from public.reviews where book_id = coalesce(new.book_id, old.book_id)),
    review_count   = (select count(*)    from public.reviews where book_id = coalesce(new.book_id, old.book_id))
  where id = coalesce(new.book_id, old.book_id);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_review_change on public.reviews;
create trigger on_review_change
  after insert or update or delete on public.reviews
  for each row execute procedure public.update_book_rating();

-- ─── Wishlists ────────────────────────────────────────────────────────────────
create table if not exists public.wishlists (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid references public.users(id) on delete cascade not null,
  book_id    uuid references public.books(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, book_id)
);

-- ─── Seller Profiles ──────────────────────────────────────────────────────────
create table if not exists public.seller_profiles (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references public.users(id) on delete cascade unique not null,
  bio           text,
  verified      boolean default false,
  total_books   int default 0,
  total_sales   int default 0,
  total_earned  numeric(14,2) default 0,
  created_at    timestamptz default now()
);

-- ─── Withdrawals ─────────────────────────────────────────────────────────────
create table if not exists public.withdrawals (
  id              uuid primary key default uuid_generate_v4(),
  seller_id       uuid references public.users(id) on delete cascade not null,
  amount          numeric(12,2) not null,
  status          text not null default 'pending' check (status in ('pending','paid','rejected')),
  requested_at    timestamptz default now(),
  paid_at         timestamptz
);

-- ─── Donations ────────────────────────────────────────────────────────────────
create table if not exists public.donations (
  id                 uuid primary key default uuid_generate_v4(),
  donor_name         text,
  amount             numeric(12,2) not null,
  message            text,
  anonymous          boolean default false,
  payment_reference  text,
  created_at         timestamptz default now()
);

-- ─── Migration: Upgrade all existing buyers to sellers ───────────────────────
-- Run this ONCE in the Supabase SQL editor to convert any existing "buyer"
-- accounts so they can also sell books (everyone is now a buyer + seller).
--
-- Step 1 — Promote all buyers to sellers
-- UPDATE public.users
--   SET role = 'seller'
--   WHERE role = 'buyer';
--
-- Step 2 — Create missing seller_profiles for those newly promoted users
-- INSERT INTO public.seller_profiles (user_id)
--   SELECT id FROM public.users
--   WHERE role = 'seller'
--     AND id NOT IN (SELECT user_id FROM public.seller_profiles)
--   ON CONFLICT DO NOTHING;
--
-- After running both statements, all users will be sellers and can upload,
-- sell, and buy books through the unified dashboard.
-- ─────────────────────────────────────────────────────────────────────────────

-- ─── Row Level Security ───────────────────────────────────────────────────────
-- Enable RLS on all tables
alter table public.users          enable row level security;
alter table public.categories     enable row level security;
alter table public.books          enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.reviews        enable row level security;
alter table public.wishlists      enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.withdrawals    enable row level security;
alter table public.donations      enable row level security;

-- Users: anyone can read, only self can write
create policy "Public users read"     on public.users for select using (true);
create policy "Users update own"      on public.users for update using (auth.uid() = id);
create policy "Users insert own"      on public.users for insert with check (auth.uid() = id);

-- Categories: public read, admin write
create policy "Public categories read" on public.categories for select using (true);
create policy "Admin categories write" on public.categories for all using ((select role from public.users where id = auth.uid()) = 'admin');

-- Books: approved books public, seller manages own, admin manages all
create policy "Public approved books"  on public.books for select using (status = 'approved' or seller_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');
create policy "Sellers insert books"   on public.books for insert with check (auth.uid() = seller_id);
create policy "Sellers update own"     on public.books for update using (seller_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');
create policy "Admin delete books"     on public.books for delete using (seller_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');

-- Orders: buyer sees own, admin sees all
create policy "Buyers see own orders"  on public.orders for select using (buyer_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');
create policy "Buyers insert orders"   on public.orders for insert with check (auth.uid() = buyer_id);
create policy "Admin update orders"    on public.orders for update using ((select role from public.users where id = auth.uid()) in ('admin') or buyer_id = auth.uid());

-- Order items: seller/buyer/admin read
create policy "Order items read"       on public.order_items for select using (seller_id = auth.uid() or (select buyer_id from public.orders where id = order_id) = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');
create policy "Order items insert"     on public.order_items for insert with check (true);

-- Reviews: public read, auth insert
create policy "Public reviews read"    on public.reviews for select using (true);
create policy "Auth insert review"     on public.reviews for insert with check (auth.uid() = user_id);
create policy "User delete own review" on public.reviews for delete using (user_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');

-- Wishlists: user sees own
create policy "User wishlists"         on public.wishlists for all using (user_id = auth.uid());

-- Seller profiles: public read, seller/admin write
create policy "Public seller profiles" on public.seller_profiles for select using (true);
create policy "Seller upsert profile"  on public.seller_profiles for all using (user_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');

-- Withdrawals: seller sees own, admin sees all
create policy "Seller withdrawals"     on public.withdrawals for all using (seller_id = auth.uid() or (select role from public.users where id = auth.uid()) = 'admin');

-- Donations: public insert and read
create policy "Public donations read"  on public.donations for select using (true);
create policy "Public donations insert" on public.donations for insert with check (true);
create policy "Admin donations manage" on public.donations for all using ((select role from public.users where id = auth.uid()) = 'admin');

-- ─── Storage Buckets ──────────────────────────────────────────────────────────
-- Run these in the Supabase SQL editor (or via the Storage UI)

-- 1. Covers bucket — public read, authenticated upload
insert into storage.buckets (id, name, public)
  values ('covers', 'covers', true)
  on conflict (id) do nothing;

create policy "Public cover read"
  on storage.objects for select
  using (bucket_id = 'covers');

create policy "Auth cover upload"
  on storage.objects for insert
  with check (bucket_id = 'covers' and auth.uid() is not null);

create policy "Owner cover delete"
  on storage.objects for delete
  using (bucket_id = 'covers' and auth.uid()::text = (storage.foldername(name))[1]);

-- 2. Books bucket — authenticated upload; public read (buyers get URL after purchase)
insert into storage.buckets (id, name, public)
  values ('books', 'books', true)
  on conflict (id) do nothing;

create policy "Public book read"
  on storage.objects for select
  using (bucket_id = 'books');

create policy "Auth book upload"
  on storage.objects for insert
  with check (bucket_id = 'books' and auth.uid() is not null);

create policy "Owner book delete"
  on storage.objects for delete
  using (bucket_id = 'books' and auth.uid()::text = (storage.foldername(name))[1]);
