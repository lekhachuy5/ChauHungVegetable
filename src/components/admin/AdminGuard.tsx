"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthState = "checking" | "signed-in" | "signed-out";

/**
 * Chặn /admin/* phía trình duyệt: chưa đăng nhập thì chuyển về /admin/login.
 * (Web tĩnh trên GitHub Pages không có server/proxy. Dữ liệu vẫn được bảo vệ
 * bằng RLS của Supabase: người chưa đăng nhập không sửa được gì.)
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname.replace(/\/$/, "").endsWith("/admin/login");
  const configured = isSupabaseConfigured();
  const [auth, setAuth] = useState<AuthState>("checking");

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth(session ? "signed-in" : "signed-out");
    });
    return () => data.subscription.unsubscribe();
  }, [configured]);

  useEffect(() => {
    if (auth === "signed-out" && !isLoginPage) router.replace("/admin/login");
    if (auth === "signed-in" && isLoginPage) router.replace("/admin");
  }, [auth, isLoginPage, router]);

  if (!configured) {
    return isLoginPage ? <>{children}</> : (
      <p className="text-sm text-amber-800">
        Chưa cấu hình Supabase nên chưa dùng được trang quản trị.
      </p>
    );
  }

  if (isLoginPage) return auth === "signed-in" ? null : <>{children}</>;
  if (auth !== "signed-in") {
    return <p className="text-sm text-stone-500">Đang kiểm tra đăng nhập...</p>;
  }
  return <>{children}</>;
}
