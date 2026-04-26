-- PROFILES
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  role text default 'customer',
  created_at timestamp default now()
);

-- PRODUCTS
create type category_enum as enum ('bread','pastry','cake','muffin','cookie');

create table products (
  id uuid primary key default gen_random_uuid(),
  name text,
  description text,
  price numeric,
  image_url text,
  category category_enum,
  stock int,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- ORDERS
create type order_status as enum (
  'pending','confirmed','preparing','out_for_delivery','delivered','cancelled'
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  customer_name text,
  customer_email text,
  delivery_address text,
  total numeric,
  status order_status default 'pending',
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- ORDER ITEMS
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity int,
  price numeric
);

-- RLS
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Products public read
create policy "Public read"
on products for select using (true);

-- Admin write
create policy "Admin write"
on products for all
using (auth.jwt() ->> 'role' = 'admin');

-- Orders insert
create policy "Anyone insert"
on orders for insert with check (true);

-- Users see own orders
create policy "User orders"
on orders for select
using (auth.uid() = user_id);

-- Admin sees all
create policy "Admin all orders"
on orders for select
using (auth.jwt() ->> 'role' = 'admin');

-- Auto profile creation
create function create_profile()
returns trigger as $$
begin
  insert into profiles(id,email)
  values (new.id,new.email);
  return new;
end;
$$ language plpgsql;

create trigger on_signup
after insert on auth.users
for each row execute procedure create_profile();

-- Seed products
insert into products (name,description,price,image_url,category,stock) values
('Sourdough Bread','Artisan sourdough',5,'https://images.unsplash.com/photo-1585478259715-6d84c2e9d3c0','bread',20),
('Chocolate Cake','Rich chocolate cake',15,'https://images.unsplash.com/photo-1605478031166-6f68e33e2c6e','cake',10);