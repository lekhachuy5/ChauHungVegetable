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

Database được quản lý bằng **migration** (Supabase CLI, đã cài sẵn qua `npm install`). Không chạy SQL tay trong SQL Editor.

1. Tạo project tại https://supabase.com.
2. Sao chép `.env.example` thành `.env.local`, điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings → API).
3. Đăng nhập CLI và link project (làm một lần trên mỗi máy):

   ```powershell
   npm run db:login
   ```

   ```powershell
   npm run db:link -- --project-ref <project-ref>
   ```

   `<project-ref>` là phần `xxxx` trong `https://xxxx.supabase.co`. CLI sẽ hỏi mật khẩu database.
4. Áp dụng migration (tạo bảng, RLS, hàm tạo/tra cứu đơn, bucket ảnh):

   ```powershell
   npm run db:push
   ```

5. (Chỉ môi trường dev) nạp dữ liệu mẫu [supabase/seed.sql](supabase/seed.sql): 5 danh mục, 15 sản phẩm, 4 đơn.

   ```powershell
   npm run db:seed
   ```

6. Tạo tài khoản admin ở **Authentication → Users → Add user** (email + mật khẩu). Đăng nhập ở `/admin/login`: trang sẽ hiện mã tài khoản; vào **Table Editor → admins → Insert row**, dán mã đó vào `user_id`, rồi tải lại trang.
7. Nên tắt đăng ký tự do: **Authentication → Providers → Email → tắt “Allow new users to sign up”**.

### Thay đổi database

```powershell
npm run db:new -- ten_thay_doi
```

Lệnh này tạo file mới trong `supabase/migrations/`. Viết SQL vào đó, rồi chạy `npm run db:push`. Không sửa file migration đã áp dụng. Xem migration nào đã chạy: `npm run db:status`.

### Tự động trên GitHub

[.github/workflows/db-migrate.yml](.github/workflows/db-migrate.yml) tự chạy migration khi push thay đổi trong `supabase/migrations/` lên nhánh `main`. Cần tạo 3 secret trong repo GitHub (Settings → Secrets and variables → Actions): `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_ID`. Workflow không nạp dữ liệu mẫu.

## Deploy thử lên GitHub Pages

[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) build web tĩnh (`STATIC_EXPORT=true`) và deploy mỗi khi push lên `main`. Địa chỉ: `https://<user>.github.io/<repo>/`.

Cài đặt một lần trong repo GitHub:
1. **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → tab Variables → mục _Repository variables_** (không phải _Environment_): thêm `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`. `.env.local` không được đưa lên repo; bản build trên GitHub lấy cấu hình từ đây. Thiếu biến thì workflow dừng và báo lỗi, không deploy bản dữ liệu mẫu.

Build thử bản tĩnh trên máy:

```powershell
$env:STATIC_EXPORT="true"; npm run build
```

Lưu ý: GitHub Pages chỉ phục vụ file tĩnh. Trang `/admin` được chặn phía trình duyệt; dữ liệu vẫn được bảo vệ bằng RLS của Supabase.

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
  components/admin/       # AdminGuard: chặn /admin/* khi chưa đăng nhập
supabase/
  migrations/             # Migration SQL (schema, RLS, RPC) – áp dụng bằng CLI
  seed.sql                # Dữ liệu mẫu cho dev
  config.jsonc            # Cấu hình Supabase CLI
.github/workflows/        # GitHub Actions chạy migration
```

## Lộ trình

- [x] **Phase 1:** Khởi tạo dự án, khung mobile `max-w-[480px]`, banner hằng ngày, Supabase client, schema
- [x] **Phase 2:** Lưới sản phẩm, bottom sheet chi tiết, ghi chú mùa vụ, giỏ hàng (giá cố định + giá theo ngày)
- [x] **Phase 3:** Checkout, lưu đơn Supabase, copy tin nhắn + mở Zalo, trang `/orders` và “Đặt lại đơn này”
- [x] **Phase 4:** Trang admin: CRUD sản phẩm, quản lý đơn, xuất Excel, cài đặt shop
