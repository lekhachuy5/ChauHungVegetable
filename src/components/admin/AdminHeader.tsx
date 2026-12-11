"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, LogOut, Package, Settings } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin/orders", label: "Đơn hàng", icon: ClipboardList },
  { href: "/admin/products", label: "Sản phẩm", icon: Package },
  { href: "/admin/settings", label: "Cài đặt", icon: Settings },
];

export function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname.replace(/\/$/, "").endsWith("/admin/login")) return null;

  async function logout() {
    if (isSupabaseConfigured()) await createClient().auth.signOut();
    router.replace("/admin/login");
  }

  return (
    <header className="sticky top-0 z-20 bg-green-700 text-white">
      <div className="flex items-center justify-between px-4 pt-2">
        <Link href="/" className="text-sm text-green-100 underline">
          ← Xem trang khách
        </Link>
        <button onClick={logout} className="flex min-h-[40px] items-center gap-1 text-sm text-green-100">
          <LogOut size={16} /> Đăng xuất
        </button>
      </div>
      <nav className="grid grid-cols-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[48px] items-center justify-center gap-1.5 border-b-4 text-sm font-semibold ${
                active ? "border-amber-300" : "border-transparent text-green-100"
              }`}
            >
              <Icon size={18} /> {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
