import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminHeader } from "@/components/admin/AdminHeader";

// Lưu ý: khi `npm run dev`, Next có thể báo "Could not validate ... instant navigation"
// cho trang admin vì AdminGuard chỉ hiện trang sau khi kiểm tra đăng nhập. Vô hại.
// Không dùng `export const instant = false` vì bản build tĩnh (GitHub Pages) tắt
// cacheComponents và sẽ báo lỗi.

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-col">
      <AdminHeader />
      <main className="flex-1 p-4">
        <AdminGuard>{children}</AdminGuard>
      </main>
    </div>
  );
}
