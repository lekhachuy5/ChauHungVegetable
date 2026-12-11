"use client";

import Link from "next/link";
import { ClipboardList, MessageCircle, Megaphone } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { formatShortDate } from "@/lib/format";

export function Header() {
  const { settings, status } = useSettings();
  const bannerText =
    status === "sample"
      ? "Web chưa được cấu hình kết nối Supabase – đang hiển thị hàng mẫu."
      : status === "error"
        ? "Không đọc được dữ liệu từ Supabase. Kiểm tra đã chạy `npm run db:push` chưa."
        : status === "loading"
          ? "Đang tải..."
          : settings.daily_banner;
  const updatedDate = settings.updated_at ? ` ${formatShortDate(new Date(settings.updated_at))}` : "";

  return (
    <header className="bg-white">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="min-w-0 text-lg leading-tight font-bold text-green-700">
          {settings.shop_name}
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/orders"
            aria-label="Đơn của tôi"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-stone-600 hover:bg-stone-100"
          >
            <ClipboardList size={22} />
          </Link>
          <a
            href={`https://zalo.me/${settings.zalo_phone}`}
            aria-label="Liên hệ Zalo"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3 text-sm font-semibold text-white"
          >
            <MessageCircle size={18} /> Zalo
          </a>
        </div>
      </div>

      {/* Daily Market Banner */}
      {bannerText && (
        <div
          className={`flex items-start gap-2 px-4 py-2 text-sm ${
            status === "error" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900"
          }`}
        >
          <Megaphone size={18} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-semibold">Cập nhật giá & tình trạng hàng ngày{updatedDate}:</span>{" "}
            {bannerText}
          </p>
        </div>
      )}
    </header>
  );
}
