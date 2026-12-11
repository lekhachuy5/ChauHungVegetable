"use client";

import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import type { Product } from "@/types/database";
import { ProductImage } from "@/components/storefront/ProductImage";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import { parsePrice, PriceInput, priceToText, SeasonalNoteInput, Toggle } from "./product-fields";

/** Sửa nhanh giá, đơn vị, còn hàng, ghi chú mùa vụ ngay trong danh sách. */
export function QuickEditRow({
  product,
  onSaved,
  onEdit,
}: {
  product: Product;
  onSaved: (p: Product) => void;
  onEdit: () => void;
}) {
  const [price, setPrice] = useState(priceToText(product.price));
  const [unit, setUnit] = useState(product.unit);
  const [inStock, setInStock] = useState(product.in_stock);
  const [note, setNote] = useState(product.seasonal_note ?? "");
  const [saving, setSaving] = useState(false);

  const dirty =
    parsePrice(price) !== product.price ||
    unit.trim() !== product.unit ||
    inStock !== product.in_stock ||
    (note.trim() || null) !== product.seasonal_note;

  async function save() {
    setSaving(true);
    const patch = {
      price: parsePrice(price),
      unit: unit.trim() || "kg",
      in_stock: inStock,
      seasonal_note: note.trim() || null,
    };
    const { data, error } = await createClient()
      .from("products")
      .update(patch)
      .eq("id", product.id)
      .select()
      .single();
    setSaving(false);
    if (error) return alert("Lưu không thành công. Thử lại.");
    const p = data as Product;
    onSaved({ ...p, price: p.price == null ? null : Number(p.price) });
  }

  return (
    <li
      className={`space-y-2 rounded-xl border p-3 ${
        product.is_active ? "border-stone-200" : "border-dashed border-stone-300 bg-stone-50"
      }`}
    >
      <div className="flex items-center gap-3">
        <ProductImage src={product.image_url} alt={product.name} className="h-12 w-12 shrink-0 rounded-lg" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-tight">
            {product.name}
            {!product.is_active && <span className="ml-1 text-xs font-normal text-stone-500">(đang ẩn)</span>}
          </p>
          <p className="text-xs text-stone-500">Đang hiện: {formatPrice(product.price, product.unit)}</p>
        </div>
        <button
          onClick={onEdit}
          aria-label={`Sửa chi tiết ${product.name}`}
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-stone-100"
        >
          <Pencil size={16} />
        </button>
      </div>

      <div className="grid grid-cols-[1fr_88px] gap-2">
        <PriceInput value={price} onChange={setPrice} />
        <input value={unit} onChange={(e) => setUnit(e.target.value)} aria-label="Đơn vị" className="input" />
      </div>
      <SeasonalNoteInput value={note} onChange={setNote} />

      <div className="flex items-center justify-between">
        <Toggle checked={inStock} onChange={setInStock} label={inStock ? "Còn hàng" : "Hết hàng"} />
        {(dirty || saving) && (
          <button
            onClick={save}
            disabled={saving}
            className="flex min-h-[40px] items-center gap-1 rounded-full bg-green-700 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            Lưu
          </button>
        )}
      </div>
    </li>
  );
}
