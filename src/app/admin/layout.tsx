import Link from "next/link";
import { AdminGuard } from "@/components/admin/AdminGuard";

const NAV = [
  { href: "/admin/products", label: "Sản phẩm" },
  { href: "/admin/orders", label: "Đơn hàng" },
  { href: "/admin/settings", label: "Cài đặt" },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between bg-green-700 px-4 py-3 text-white">
        <Link href="/admin" className="font-bold">
          Quản trị
        </Link>
        <nav className="flex gap-3 text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:underline">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1 p-4">
        <AdminGuard>{children}</AdminGuard>
      </main>
    </div>
  );
}
