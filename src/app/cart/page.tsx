"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBasket, Trash2 } from "lucide-react";
import { cartTotals, useCart } from "@/store/cart";
import { formatPrice, formatVnd, isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ProductImage } from "@/components/storefront/ProductImage";
import { SeasonalAlert } from "@/components/storefront/SeasonalAlert";

export default function CartPage() {
  const hydrated = useHydrated();
  const { items, setQuantity, setNote, remove, clear } = useCart();
  const { total, hasMarketPriceItems } = cartTotals(items);

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-stone-200 bg-white px-2 py-1">
        <Link
          href="/"
          aria-label="Quay lại"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <ArrowLeft size={22} />
        </Link>
        <h1 className="flex-1 text-lg font-bold">Giỏ hàng</h1>
        {hydrated && items.length > 0 && (
          <button
            onClick={() => confirm("Xóa hết giỏ hàng?") && clear()}
            className="min-h-[44px] px-3 text-sm text-red-600"
          >
            Xóa hết
          </button>
        )}
      </header>

      {!hydrated ? null : items.length === 0 ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
          <ShoppingBasket size={48} className="text-stone-300" />
          <p className="text-stone-500">Giỏ hàng đang trống.</p>
          <Link
            href="/"
            className="flex min-h-[44px] items-center rounded-full bg-green-600 px-5 font-semibold text-white"
          >
            Chọn hàng
          </Link>
        </main>
      ) : (
        <main className="flex-1 pb-44">
          <ul className="divide-y divide-stone-100">
            {items.map((item) => {
              const marketPrice = isMarketPrice(item.price);
              return (
                <li key={item.product_id} className="space-y-2 px-4 py-3">
                  <div className="flex gap-3">
                    <ProductImage
                      src={item.image_url}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium leading-snug">{item.name}</p>
                        <button
                          onClick={() => remove(item.product_id)}
                          aria-label={`Bỏ ${item.name}`}
                          className="-mr-2 -mt-2 flex min-h-[44px] min-w-[44px] items-center justify-center text-stone-400"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <p className="text-sm text-stone-500">{formatPrice(item.price, item.unit)}</p>
                    </div>
                  </div>

                  {item.seasonal_note && <SeasonalAlert note={item.seasonal_note} />}

                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(q) => setQuantity(item.product_id, q)}
                    />
                    <p
                      className={`font-semibold ${marketPrice ? "text-amber-700" : "text-green-700"}`}
                    >
                      {marketPrice ? MARKET_PRICE_LABEL : formatVnd(item.price! * item.quantity)}
                    </p>
                  </div>

                  <input
                    value={item.item_note}
                    onChange={(e) => setNote(item.product_id, e.target.value)}
                    placeholder="Ghi chú cho món này (vd: chọn trái chín vừa)"
                    className="min-h-[44px] w-full rounded-lg border border-stone-200 px-3 text-sm"
                  />
                </li>
              );
            })}
          </ul>

          <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] space-y-2 border-t border-stone-200 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-stone-600">Tạm tính</span>
              <span className="text-right text-lg font-bold text-green-700">
                {formatVnd(total)}
                {hasMarketPriceItems && (
                  <span className="block text-sm font-medium text-amber-700">
                    + Hàng tính giá theo ngày
                  </span>
                )}
              </span>
            </div>
            {hasMarketPriceItems && (
              <p className="text-xs text-stone-500">
                Shop sẽ báo giá chính xác qua Zalo trước khi giao.
              </p>
            )}
            {/* TODO Phase 3: form thông tin khách + "Gửi đơn qua Zalo" */}
            <button
              disabled
              className="min-h-[48px] w-full rounded-full bg-green-600 font-semibold text-white disabled:opacity-50"
            >
              Đặt hàng (Phase 3)
            </button>
          </div>
        </main>
      )}
    </>
  );
}
