"use client";

import { AlertTriangle, Plus } from "lucide-react";
import type { Product } from "@/types/database";
import { formatPrice, isMarketPrice } from "@/lib/format";
import { ProductImage } from "./ProductImage";

export function ProductCard({
  product,
  onOpen,
  onQuickAdd,
}: {
  product: Product;
  onOpen: () => void;
  onQuickAdd: () => void;
}) {
  const marketPrice = isMarketPrice(product.price);

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white ${
        product.in_stock ? "" : "opacity-60"
      }`}
    >
      <button onClick={onOpen} className="text-left">
        <div className="relative">
          <ProductImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
          {product.seasonal_note && (
            <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-amber-100/95 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              <AlertTriangle size={12} /> Lưu ý
            </span>
          )}
          {!product.in_stock && (
            <span className="absolute inset-x-0 bottom-0 bg-stone-800/75 py-1 text-center text-xs font-semibold text-white">
              Tạm hết hàng
            </span>
          )}
        </div>
        <div className="px-2.5 pb-1 pt-2">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</h3>
          <p
            className={`mt-1 text-sm font-semibold ${
              marketPrice ? "text-amber-700" : "text-green-700"
            }`}
          >
            {formatPrice(product.price, product.unit)}
          </p>
          {marketPrice && <p className="text-xs text-stone-500">Đơn vị: {product.unit}</p>}
        </div>
      </button>

      <div className="mt-auto flex justify-end px-2 pb-2">
        <button
          onClick={onQuickAdd}
          disabled={!product.in_stock}
          aria-label={`Thêm ${product.name} vào giỏ`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-green-600 text-white active:scale-95 disabled:bg-stone-300"
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}
