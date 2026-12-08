"use client";

import { useState } from "react";
import type { Product } from "@/types/database";
import { formatPrice, formatVnd, isMarketPrice } from "@/lib/format";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ProductImage } from "./ProductImage";
import { SeasonalAlert } from "./SeasonalAlert";

export function ProductSheet({
  product,
  onClose,
  onAdd,
}: {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product, quantity: number) => void;
}) {
  return (
    <BottomSheet open={product !== null} onClose={onClose} title={product?.name}>
      {/* key: reset số lượng khi đổi sản phẩm */}
      {product && <SheetBody key={product.id} product={product} onAdd={onAdd} />}
    </BottomSheet>
  );
}

function SheetBody({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product, quantity: number) => void;
}) {
  const [qty, setQty] = useState(1);
  const marketPrice = isMarketPrice(product.price);

  return (
    <div className="space-y-4 px-4 pb-4">
      <ProductImage src={product.image_url} alt={product.name} className="aspect-[4/3] w-full rounded-xl" />

      <div>
        <h2 className="text-xl font-bold">{product.name}</h2>
        <p className={`mt-1 text-lg font-semibold ${marketPrice ? "text-amber-700" : "text-green-700"}`}>
          {formatPrice(product.price, product.unit)}
        </p>
        <p className="text-sm text-stone-500">Đơn vị tính: {product.unit}</p>
      </div>

      {product.seasonal_note && <SeasonalAlert note={product.seasonal_note} />}

      {marketPrice && (
        <p className="rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
          Món này giá thay đổi theo chợ mỗi ngày. Shop sẽ báo giá chính xác qua Zalo trước khi giao.
        </p>
      )}

      {product.description && (
        <p className="whitespace-pre-line text-sm text-stone-700">{product.description}</p>
      )}

      {product.in_stock ? (
        <div className="flex items-center gap-3 pt-2">
          <QuantityStepper value={qty} onChange={setQty} />
          <button
            onClick={() => onAdd(product, qty)}
            className="min-h-[48px] flex-1 rounded-full bg-green-600 font-semibold text-white active:scale-[0.98]"
          >
            Thêm vào giỏ
            {!marketPrice && ` · ${formatVnd(product.price! * qty)}`}
          </button>
        </div>
      ) : (
        <p className="rounded-full bg-stone-200 py-3 text-center font-semibold text-stone-600">
          Tạm hết hàng
        </p>
      )}
    </div>
  );
}
