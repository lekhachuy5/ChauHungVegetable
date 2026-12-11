"use client";

import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import type { Category, Product } from "@/types/database";
import { ProductImage } from "@/components/storefront/ProductImage";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image";
import {
  parsePrice,
  PriceInput,
  priceToText,
  SeasonalNoteInput,
  Toggle,
  UNIT_CHIPS,
} from "./product-fields";

const BUCKET = "product-images";

/** Form tạo / sửa đầy đủ một sản phẩm. product = null là tạo mới. */
export function ProductForm({
  product,
  categories,
  onCategoryAdded,
  onSaved,
}: {
  product: Product | null;
  categories: Category[];
  onCategoryAdded: (c: Category) => void;
  onSaved: (p: Product) => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [unit, setUnit] = useState(product?.unit ?? "kg");
  const [price, setPrice] = useState(priceToText(product?.price ?? null));
  const [note, setNote] = useState(product?.seasonal_note ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [categoryId, setCategoryId] = useState(product?.category_id ?? categories[0]?.id ?? "");
  const [inStock, setInStock] = useState(product?.in_stock ?? true);
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const blob = await compressImage(file);
      const path = `${crypto.randomUUID()}.jpg`;
      const storage = createClient().storage.from(BUCKET);
      const { error } = await storage.upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      setImageUrl(storage.getPublicUrl(path).data.publicUrl);
    } catch {
      setError("Tải ảnh lên không thành công.");
    } finally {
      setUploading(false);
    }
  }

  async function addCategory() {
    const n = prompt("Tên danh mục mới:")?.trim();
    if (!n) return;
    const { data, error } = await createClient()
      .from("categories")
      .insert({ name: n, sort_order: categories.length + 1 })
      .select()
      .single();
    if (error) return alert("Không thêm được danh mục.");
    onCategoryAdded(data as Category);
    setCategoryId((data as Category).id);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Nhập tên sản phẩm.");
    setSaving(true);
    setError(null);
    const row = {
      name: name.trim(),
      unit: unit.trim() || "kg",
      price: parsePrice(price),
      seasonal_note: note.trim() || null,
      description: description.trim() || null,
      category_id: categoryId || null,
      in_stock: inStock,
      is_active: isActive,
      image_url: imageUrl,
    };
    const products = createClient().from("products");
    const { data, error } = product
      ? await products.update(row).eq("id", product.id).select().single()
      : await products.insert(row).select().single();
    setSaving(false);
    if (error) return setError("Lưu không thành công.");
    const p = data as Product;
    onSaved({ ...p, price: p.price == null ? null : Number(p.price) });
  }

  return (
    <form onSubmit={save} className="space-y-3 px-4 pb-6">
      <h2 className="text-lg font-bold">{product ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>

      <label className="flex cursor-pointer items-center gap-3">
        <ProductImage src={imageUrl} alt={name} className="h-20 w-20 shrink-0 rounded-xl" />
        <span className="flex min-h-[44px] items-center gap-1 rounded-full border border-stone-300 px-3 text-sm">
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
          {imageUrl ? "Đổi ảnh" : "Chọn / chụp ảnh"}
        </span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onPickImage(e.target.files?.[0])}
        />
      </label>

      <Labeled label="Tên sản phẩm *">
        <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
      </Labeled>

      <div className="grid grid-cols-[1fr_100px] gap-2">
        <Labeled label="Giá bán">
          <PriceInput value={price} onChange={setPrice} />
        </Labeled>
        <Labeled label="Đơn vị tính">
          <input value={unit} onChange={(e) => setUnit(e.target.value)} className="input" />
        </Labeled>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {UNIT_CHIPS.map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => setUnit(u)}
            className={`rounded-full px-3 py-1 text-xs ${unit === u ? "bg-green-700 text-white" : "bg-stone-100"}`}
          >
            {u}
          </button>
        ))}
      </div>

      <Labeled label="Ghi chú mùa vụ / thời tiết">
        <SeasonalNoteInput value={note} onChange={setNote} />
      </Labeled>

      <Labeled label="Danh mục">
        <div className="flex gap-2">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
            <option value="">(Không có)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addCategory}
            className="shrink-0 rounded-lg border border-stone-300 px-3 text-sm"
          >
            + Mới
          </button>
        </div>
      </Labeled>

      <Labeled label="Mô tả">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="input py-2"
        />
      </Labeled>

      <div className="flex flex-wrap gap-x-6">
        <Toggle checked={inStock} onChange={setInStock} label="Còn hàng" />
        <Toggle checked={isActive} onChange={setIsActive} label="Hiện cho khách" />
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <button
        disabled={saving || uploading}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-green-700 font-semibold text-white disabled:opacity-60"
      >
        {saving && <Loader2 size={18} className="animate-spin" />}
        {product ? "Lưu thay đổi" : "Thêm sản phẩm"}
      </button>
    </form>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}
