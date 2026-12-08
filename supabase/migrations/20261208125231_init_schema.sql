-- =============================================================
-- ChauHungVegetable – migration khởi tạo schema
-- Áp dụng bằng Supabase CLI: `npm run db:push` (hoặc GitHub Actions).
-- Không sửa file migration đã áp dụng; thay đổi mới thì tạo migration mới:
--   npm run db:new -- <ten_thay_doi>
-- Các câu lệnh viết kiểu "if not exists / drop ... if exists" nên an toàn
-- cả khi trước đó đã chạy tay schema.sql cũ trong SQL Editor.
-- =============================================================

create extension if not exists "pgcrypto";

-- ---------- settings ----------
create table if not exists public.settings (
  id text primary key default 'default',
  shop_name text not null default 'Nông Sản Tươi Sạch',
  zalo_phone text not null default '0901234567',
  daily_banner text,
  updated_at timestamptz not null default now()
);

insert into public.settings (id) values ('default') on conflict (id) do nothing;

-- ---------- categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null default 'kg',
  price numeric,                -- null = "Giá theo ngày"
  seasonal_note text,
  description text,
  image_url text,
  category_id uuid references public.categories (id) on delete set null,
  in_stock boolean not null default true,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ---------- orders ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_address text not null,
  order_note text,
  items jsonb not null default '[]'::jsonb,
  estimated_total numeric not null default 0,
  has_market_price_items boolean not null default false,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_customer_phone_idx on public.orders (customer_phone);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- ---------- admins (tài khoản Supabase Auth được quyền quản trị) ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- updated_at triggers ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();

-- ---------- Quyền truy cập bảng (Data API) ----------
-- Project Supabase mới không tự cấp quyền cho anon/authenticated nữa.
-- RLS bên dưới vẫn quyết định từng dòng ai được xem/sửa.
grant usage on schema public to anon, authenticated;
grant select on public.settings, public.categories, public.products to anon, authenticated;
grant insert, update, delete on public.settings, public.categories, public.products to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select on public.admins to authenticated;

-- ---------- Row Level Security ----------
alter table public.settings   enable row level security;
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.orders     enable row level security;
alter table public.admins     enable row level security;

-- Khách xem được cài đặt, danh mục, sản phẩm đang bán
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (is_active or public.is_admin());

-- Admin toàn quyền
drop policy if exists "admin all settings" on public.settings;
create policy "admin all settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin all categories" on public.categories;
create policy "admin all categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin all products" on public.products;
create policy "admin all products" on public.products for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin all orders" on public.orders;
create policy "admin all orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins for select using (user_id = auth.uid());

-- Khách KHÔNG đọc/ghi bảng orders trực tiếp; dùng các hàm bên dưới.

-- ---------- RPC: tạo đơn (sinh mã DH-xxxx) ----------
create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_order_note text,
  p_items jsonb,
  p_estimated_total numeric,
  p_has_market_price_items boolean
) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code text;
begin
  loop
    v_code := 'DH-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');
    exit when not exists (select 1 from public.orders where order_code = v_code);
  end loop;

  insert into public.orders (
    order_code, customer_name, customer_phone, customer_address,
    order_note, items, estimated_total, has_market_price_items
  ) values (
    v_code, p_customer_name, p_customer_phone, p_customer_address,
    p_order_note, coalesce(p_items, '[]'::jsonb), coalesce(p_estimated_total, 0),
    coalesce(p_has_market_price_items, false)
  );

  return v_code;
end $$;

-- ---------- RPC: tra cứu đơn theo mã (localStorage) ----------
create or replace function public.get_orders_by_codes(p_codes text[])
returns setof public.orders
language sql stable security definer set search_path = public as $$
  select * from public.orders where order_code = any (p_codes) order by created_at desc;
$$;

-- ---------- RPC: tra cứu đơn theo SĐT hoặc mã đơn ----------
create or replace function public.find_orders(p_query text)
returns setof public.orders
language sql stable security definer set search_path = public as $$
  select * from public.orders
  where customer_phone = trim(p_query)
     or order_code = upper(trim(both '#' from trim(p_query)))
  order by created_at desc
  limit 20;
$$;

grant execute on function public.create_order(text, text, text, text, jsonb, numeric, boolean) to anon, authenticated;
grant execute on function public.get_orders_by_codes(text[]) to anon, authenticated;
grant execute on function public.find_orders(text) to anon, authenticated;

-- ---------- Storage: ảnh sản phẩm ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select using (bucket_id = 'product-images');
drop policy if exists "admin write product images" on storage.objects;
create policy "admin write product images" on storage.objects
  for all using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

-- =============================================================
-- Sau khi tạo tài khoản admin trong Authentication → Users, chạy:
--   insert into public.admins (user_id)
--   select id from auth.users where email = '<email-admin>';
-- =============================================================
