"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** /admin → mở thẳng trang Đơn hàng (việc shop làm nhiều nhất). */
export default function AdminHome() {
  const router = useRouter();
  useEffect(() => router.replace("/admin/orders"), [router]);
  return null;
}
