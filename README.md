# Châu Hưng – Web đặt rau củ qua Zalo

Web bán nông sản tươi cho gia đình: khách xem hàng theo ngày (giá linh hoạt, ghi chú mùa vụ), cho vào giỏ, gửi đơn qua **Zalo**. Đơn được lưu vào **Supabase**, có trang quản trị để sửa giá hằng ngày và xuất Excel.

Tài liệu kỹ thuật gốc: “Cấu trúc kỹ thuật dự án web tạp hóa Zalo” (bản cập nhật).

## Công nghệ

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS 4 + Lucide React
- Supabase (PostgreSQL, Auth, Storage)
- Zustand (giỏ hàng & thông tin khách lưu trong `localStorage`)
- SheetJS `xlsx` (xuất Excel đơn hàng)

## Chạy trên máy

Yêu cầu: Node.js 20.9 trở lên.

```powershell
npm install
```

```powershell
npm run dev
```

Mở http://localhost:3000. Khi chưa cấu hình Supabase, trang vẫn chạy với dữ liệu mẫu.

Các lệnh khác: `npm run build` (build production), `npm start` (chạy bản build), `npm run lint`.

## Kết nối Supabase

1. Tạo project tại https://supabase.com.
2. Vào **SQL Editor**, dán và chạy toàn bộ [supabase/schema.sql](supabase/schema.sql) (tạo bảng, RLS, hàm tạo/tra cứu đơn, bucket ảnh).
   - (Tùy chọn) chạy tiếp [supabase/seed.sql](supabase/seed.sql) để có dữ liệu mẫu: 5 danh mục, 15 sản phẩm, 4 đơn. Chạy lại nhiều lần cũng không bị trùng.
3. Sao chép `.env.example` thành `.env.local`, điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API).
4. Tạo tài khoản admin ở **Authentication → Users**, rồi chạy câu lệnh cuối trong `schema.sql` để thêm email đó vào bảng `admins`.
5. Nên tắt đăng ký tự do: **Authentication → Providers → Email → tắt “Allow new users to sign up”**.

## Cấu trúc thư mục

```
src/
  app/
    page.tsx              # Trang cửa hàng (khách)
    orders/               # Đơn của tôi + đặt lại đơn
    admin/
      login/              # Đăng nhập Supabase
      products/           # Sửa nhanh giá, ghi chú mùa vụ
      orders/             # Quản lý đơn + Xuất Excel
      settings/           # Tên shop, SĐT Zalo, banner
  components/storefront/  # Header, banner, (sau này) lưới sản phẩm, giỏ hàng
  lib/
    supabase/             # client (trình duyệt) & server
    format.ts             # Định dạng giá, "Giá theo ngày"
    settings.ts           # Đọc cài đặt shop
  store/                  # Zustand: cart, customer (my_orders)
  types/database.ts       # Kiểu dữ liệu theo schema
  proxy.ts                # Bảo vệ /admin/* (Next 16: middleware → proxy)
supabase/schema.sql       # Schema + RLS + RPC
```

## Lộ trình

- [x] **Phase 1:** Khởi tạo dự án, khung mobile `max-w-[480px]`, banner hằng ngày, Supabase client, schema
- [x] **Phase 2:** Lưới sản phẩm, bottom sheet chi tiết, ghi chú mùa vụ, giỏ hàng (giá cố định + giá theo ngày)
- [ ] **Phase 3:** Checkout, lưu đơn Supabase, copy tin nhắn + mở Zalo, trang `/orders` và “Đặt lại đơn này”
- [ ] **Phase 4:** Trang admin: CRUD sản phẩm, quản lý đơn, xuất Excel, cài đặt shop
