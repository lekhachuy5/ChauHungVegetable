-- =============================================================
-- ChauHungVegetable – dữ liệu mẫu để test
-- CHỈ dùng cho môi trường dev/test, KHÔNG chạy trên production.
-- Nạp lên project Supabase đã link:  npm run db:seed
-- (Supabase local: tự chạy sau migration khi `supabase db reset`.)
-- Chạy lại nhiều lần được: dữ liệu mẫu cũ (cùng id / mã đơn) sẽ được ghi đè.
-- =============================================================

-- ---------- Cài đặt shop ----------
insert into public.settings (id, shop_name, zalo_phone, daily_banner)
values (
  'default',
  'Nông Sản Châu Hưng',
  '0785555772',
  'Hôm nay trời mưa, một số loại rau ăn lá giá nhỉnh hơn nhẹ mong khách thông cảm!'
)
on conflict (id) do update set
  shop_name    = excluded.shop_name,
  zalo_phone   = excluded.zalo_phone,
  daily_banner = excluded.daily_banner;

-- ---------- Danh mục ----------
insert into public.categories (id, name, sort_order) values
  ('11111111-0000-0000-0000-000000000001', 'Rau ăn lá', 1),
  ('11111111-0000-0000-0000-000000000002', 'Củ quả',    2),
  ('11111111-0000-0000-0000-000000000003', 'Trái cây',  3),
  ('11111111-0000-0000-0000-000000000004', 'Gia vị',    4),
  ('11111111-0000-0000-0000-000000000005', 'Trứng & đồ khô', 5)
on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order;

-- ---------- Sản phẩm ----------
-- price = null  → hiển thị "Giá theo ngày"
-- seasonal_note → hiện nhãn cảnh báo mùa vụ
insert into public.products
  (id, name, unit, price, seasonal_note, description, category_id, in_stock, is_active)
values
  -- Rau ăn lá
  ('22222222-0000-0000-0000-000000000001', 'Rau muống', 'bó', 15000,
   'Mưa nhiều, giá nhỉnh hơn bình thường', 'Rau muống nước, hái sáng sớm.',
   '11111111-0000-0000-0000-000000000001', true, true),
  ('22222222-0000-0000-0000-000000000002', 'Cải ngọt', 'bó', 12000,
   null, 'Cải ngọt trồng không thuốc, bó khoảng 400g.',
   '11111111-0000-0000-0000-000000000001', true, true),
  ('22222222-0000-0000-0000-000000000003', 'Xà lách thủy canh', 'kg', 60000,
   null, 'Xà lách giòn, rửa sơ là ăn được.',
   '11111111-0000-0000-0000-000000000001', true, true),
  ('22222222-0000-0000-0000-000000000004', 'Mồng tơi', 'bó', 10000,
   'Hàng hơi nhỏ do thời tiết', 'Nấu canh cua, canh tôm.',
   '11111111-0000-0000-0000-000000000001', false, true),

  -- Củ quả
  ('22222222-0000-0000-0000-000000000005', 'Cà chua', 'kg', 35000,
   null, 'Cà chua Đà Lạt chín cây.',
   '11111111-0000-0000-0000-000000000002', true, true),
  ('22222222-0000-0000-0000-000000000006', 'Bí đỏ', 'kg', 20000,
   null, 'Bí đỏ hồ lô, ruột dẻo.',
   '11111111-0000-0000-0000-000000000002', true, true),
  ('22222222-0000-0000-0000-000000000007', 'Khoai lang mật', 'kg', null,
   'Giá theo chợ hôm nay, shop báo lại qua Zalo', 'Khoai lang mật nướng chảy mật.',
   '11111111-0000-0000-0000-000000000002', true, true),
  ('22222222-0000-0000-0000-000000000008', 'Cà rốt', 'kg', 25000,
   null, null,
   '11111111-0000-0000-0000-000000000002', true, true),

  -- Trái cây
  ('22222222-0000-0000-0000-000000000009', 'Xoài cát Hòa Lộc', 'kg', 85000,
   'Hàng đầu mùa, trái chưa đều', 'Xoài cát chín cây, ngọt thơm.',
   '11111111-0000-0000-0000-000000000003', true, true),
  ('22222222-0000-0000-0000-000000000010', 'Bưởi da xanh', 'trái', null,
   null, 'Trái 1.2–1.8kg, giá tùy trái.',
   '11111111-0000-0000-0000-000000000003', true, true),
  ('22222222-0000-0000-0000-000000000011', 'Chuối sứ', 'nải', 30000,
   null, null,
   '11111111-0000-0000-0000-000000000003', true, true),

  -- Gia vị
  ('22222222-0000-0000-0000-000000000012', 'Hành lá', 'bó', 5000,
   null, null,
   '11111111-0000-0000-0000-000000000004', true, true),
  ('22222222-0000-0000-0000-000000000013', 'Ớt hiểm', 'túi', 10000,
   'Giá cao hơn bình thường do khan hàng', 'Túi 100g.',
   '11111111-0000-0000-0000-000000000004', true, true),

  -- Trứng & đồ khô
  ('22222222-0000-0000-0000-000000000014', 'Trứng gà ta', 'chục', 45000,
   null, 'Trứng gà thả vườn.',
   '11111111-0000-0000-0000-000000000005', true, true),

  -- Sản phẩm đã ẩn (is_active = false): khách KHÔNG thấy, admin thấy
  ('22222222-0000-0000-0000-000000000015', 'Măng cụt', 'kg', 70000,
   'Hết mùa', null,
   '11111111-0000-0000-0000-000000000003', false, false)
on conflict (id) do update set
  name = excluded.name, unit = excluded.unit, price = excluded.price,
  seasonal_note = excluded.seasonal_note, description = excluded.description,
  category_id = excluded.category_id, in_stock = excluded.in_stock,
  is_active = excluded.is_active;

-- ---------- Đơn hàng mẫu ----------
-- Đơn mẫu dùng mã DH-9001 → DH-9004 (create_order tự bỏ qua mã đã có).
-- Tra thử ở trang /orders bằng SĐT 0900000001 hoặc mã DH-9001.
insert into public.orders
  (order_code, customer_name, customer_phone, customer_address, order_note,
   items, estimated_total, has_market_price_items, status, created_at)
values
  ('DH-9001', 'Chị Lan', '0900000001', '12 Nguyễn Trãi, Q.5', 'Giao trước 10h',
   '[
     {"product_id":"22222222-0000-0000-0000-000000000001","name":"Rau muống","unit":"bó","price":15000,"quantity":2,"seasonal_note":"Mưa nhiều, giá nhỉnh hơn bình thường","item_note":null},
     {"product_id":"22222222-0000-0000-0000-000000000005","name":"Cà chua","unit":"kg","price":35000,"quantity":1,"seasonal_note":null,"item_note":"chọn trái chín vừa"}
   ]'::jsonb,
   65000, false, 'new', now()),

  ('DH-9002', 'Anh Minh', '0900000002', '45 Lê Lợi, Q.1', null,
   '[
     {"product_id":"22222222-0000-0000-0000-000000000009","name":"Xoài cát Hòa Lộc","unit":"kg","price":85000,"quantity":2,"seasonal_note":"Hàng đầu mùa, trái chưa đều","item_note":null},
     {"product_id":"22222222-0000-0000-0000-000000000010","name":"Bưởi da xanh","unit":"trái","price":null,"quantity":1,"seasonal_note":null,"item_note":"trái to"}
   ]'::jsonb,
   170000, true, 'confirmed', now() - interval '1 day'),

  ('DH-9003', 'Chị Lan', '0900000001', '12 Nguyễn Trãi, Q.5', null,
   '[
     {"product_id":"22222222-0000-0000-0000-000000000014","name":"Trứng gà ta","unit":"chục","price":45000,"quantity":1,"seasonal_note":null,"item_note":null},
     {"product_id":"22222222-0000-0000-0000-000000000002","name":"Cải ngọt","unit":"bó","price":12000,"quantity":3,"seasonal_note":null,"item_note":null}
   ]'::jsonb,
   81000, false, 'completed', now() - interval '3 days'),

  ('DH-9004', 'Cô Hoa', '0900000003', '8 Hai Bà Trưng, Q.3', 'Gọi trước khi giao',
   '[
     {"product_id":"22222222-0000-0000-0000-000000000007","name":"Khoai lang mật","unit":"kg","price":null,"quantity":2,"seasonal_note":"Giá theo chợ hôm nay, shop báo lại qua Zalo","item_note":null}
   ]'::jsonb,
   0, true, 'cancelled', now() - interval '6 days')
on conflict (order_code) do update set
  customer_name = excluded.customer_name, customer_phone = excluded.customer_phone,
  customer_address = excluded.customer_address, order_note = excluded.order_note,
  items = excluded.items, estimated_total = excluded.estimated_total,
  has_market_price_items = excluded.has_market_price_items,
  status = excluded.status, created_at = excluded.created_at;

-- ---------- Kiểm tra nhanh ----------
select
  (select count(*) from public.categories) as so_danh_muc,
  (select count(*) from public.products)   as so_san_pham,
  (select count(*) from public.orders)     as so_don_hang;
