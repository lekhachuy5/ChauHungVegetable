"use client";

import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { cartTotals, useCart } from "@/store/cart";
import { formatVnd } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";

/** Thanh giỏ hàng dính đáy màn hình, chỉ hiện khi giỏ có hàng. */
export function CartBar() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  if (!hydrated || items.length === 0) return null;

  const count = items.reduce((n, i) => n + i.quantity, 0);
  const { total, hasMarketPriceItems } = cartTotals(items);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <Link
        href="/cart"
        className="flex min-h-[56px] items-center gap-3 rounded-2xl bg-green-700 px-4 text-white shadow-lg active:scale-[0.99]"
      >
        <span className="relative">
          <ShoppingBasket size={24} />
          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-bold text-stone-900">
            {count}
          </span>
        </span>
        <span className="flex-1 text-sm leading-tight">
          <span className="block font-semibold">{formatVnd(total)}</span>
          {hasMarketPriceItems && (
            <span className="block text-xs text-green-100">+ hàng tính giá theo ngày</span>
          )}
        </span>
        <span className="font-semibold">Xem giỏ</span>
      </Link>
    </div>
  );
}
