"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus } from "@/types/database";
import { formatVnd, isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-blue-100 text-blue-800",
  confirmed: "bg-amber-100 text-amber-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-stone-200 text-stone-600",
};

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function OrderCard({
  order,
  highlight,
  reordering,
  onReorder,
}: {
  order: Order;
  highlight?: boolean;
  reordering: boolean;
  onReorder: () => void;
}) {
  return (
    <article
      className={`space-y-2 rounded-xl border p-3 ${highlight ? "border-green-600 ring-1 ring-green-600" : "border-stone-200"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold">#{order.order_code}</p>
          <p className="text-xs text-stone-500">{formatDateTime(order.created_at)}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[order.status]}`}>
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </div>

      <ul className="space-y-0.5 text-sm">
        {order.items.map((i) => (
          <li key={i.product_id} className="flex justify-between gap-2">
            <span>
              {i.name} ({i.unit}) x{i.quantity}
            </span>
            <span className="text-stone-600">
              {isMarketPrice(i.price) ? MARKET_PRICE_LABEL : formatVnd(i.price! * i.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-stone-100 pt-2">
        <p className="text-sm">
          Tạm tính <b className="text-green-700">{formatVnd(order.estimated_total)}</b>
          {order.has_market_price_items && <span className="text-amber-700"> + giá theo ngày</span>}
        </p>
        <button
          onClick={onReorder}
          disabled={reordering}
          aria-label="Đặt lại đơn này"
          className="flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-green-600 px-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {reordering ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />}
          Đặt lại
        </button>
      </div>
      <p className="text-[11px] text-stone-400">Đặt lại sẽ dùng giá và tình trạng hàng của hôm nay.</p>
    </article>
  );
}
