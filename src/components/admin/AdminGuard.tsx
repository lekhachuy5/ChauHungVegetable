"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthState =
  | { status: "checking" }
  | { status: "signed-out" }
  | { status: "signed-in"; userId: string; email: string; isAdmin: boolean | null };

/**
 * Chặn /admin/* phía trình duyệt: chưa đăng nhập thì chuyển về /admin/login.
 * (Web tĩnh trên GitHub Pages không có server/proxy. Dữ liệu vẫn được bảo vệ
 * bằng RLS của Supabase: chỉ tài khoản có trong bảng `admins` mới sửa được.)
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname.replace(/\/$/, "").endsWith("/admin/login");
  const configured = isSupabaseConfigured();
  const [auth, setAuth] = useState<AuthState>({ status: "checking" });

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) return setAuth({ status: "signed-out" });
      const userId = session.user.id;
      const email = session.user.email ?? "";
      setAuth({ status: "signed-in", userId, email, isAdmin: null });
      // Không gọi Supabase trực tiếp trong callback này (có thể treo) → defer.
      setTimeout(async () => {
        const { data: row } = await supabase
          .from("admins")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle();
        setAuth({ status: "signed-in", userId, email, isAdmin: Boolean(row) });
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [configured]);

  useEffect(() => {
    if (auth.status === "signed-out" && !isLoginPage) router.replace("/admin/login");
    if (auth.status === "signed-in" && isLoginPage) router.replace("/admin/orders");
  }, [auth.status, isLoginPage, router]);

  if (!configured) {
    return isLoginPage ? <>{children}</> : (
      <p className="text-sm text-amber-800">
        Chưa cấu hình Supabase nên chưa dùng được trang quản trị.
      </p>
    );
  }

  if (isLoginPage) return auth.status === "signed-in" ? null : <>{children}</>;
  if (auth.status !== "signed-in" || auth.isAdmin === null) {
    return <p className="text-sm text-stone-500">Đang kiểm tra đăng nhập...</p>;
  }
  if (!auth.isAdmin) {
    return (
      <div className="space-y-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">Tài khoản {auth.email} chưa có quyền quản trị.</p>
        <p>
          Vào Supabase → Table Editor → bảng <code>admins</code> → Insert row, dán mã tài khoản
          bên dưới vào cột <code>user_id</code> rồi tải lại trang.
        </p>
        <code className="block select-all break-all rounded bg-white p-2">{auth.userId}</code>
      </div>
    );
  }
  return <>{children}</>;
}
