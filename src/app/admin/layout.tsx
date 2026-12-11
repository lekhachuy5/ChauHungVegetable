import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminHeader } from "@/components/admin/AdminHeader";

// Trang admin chỉ hiện sau khi AdminGuard kiểm tra đăng nhập trong trình duyệt,
// nên bỏ kiểm tra "instant navigation" của Next cho nhánh này.
export const instant = false;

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
