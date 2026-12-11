"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import type { Category, Product } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { normalizeVi } from "@/lib/catalog";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { QuickEditRow } from "@/components/admin/QuickEditRow";
import { ProductForm } from "@/components/admin/ProductForm";

type Editing = { product: Product | null } | null;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [editing, setEditing] = useState<Editing>(null);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from("products").select("*").order("name"),
      supabase.from("categories").select("*").order("sort_order"),
    ]).then(([p, c]) => {
      setProducts(
        ((p.data ?? []) as Product[]).map((x) => ({ ...x, price: x.price == null ? null : Number(x.price) })),
      );
      setCategories((c.data ?? []) as Category[]);
    });
  }, []);

  const [toast, setToast] = useState<string | null>(null);
  const upsert = useCallback((p: Product) => {
    setToast(`Đã lưu ${p.name}`);
    setTimeout(() => setToast(null), 1800);
    setProducts((list) => {
      if (!list) return [p];
      return list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? p : x)) : [p, ...list];
    });
  }, []);

  const visible = useMemo(() => {
    const q = normalizeVi(query);
    return (products ?? [])
      .filter((p) => categoryId === "all" || p.category_id === categoryId)
      .filter((p) => !q || normalizeVi(p.name).includes(q))
      .sort((a, b) => Number(b.is_active) - Number(a.is_active));
  }, [products, query, categoryId]);

  const closeSheet = useCallback(() => setEditing(null), []);

  return (
    <div className="space-y-3 pb-20">
      <p className="text-sm text-stone-600">
        Sửa giá, đơn vị, còn/hết hàng, ghi chú mùa vụ ngay bên dưới rồi bấm <b>Lưu</b>. Để trống giá = “Giá theo
        ngày”.
      </p>

      <label className="flex min-h-[44px] items-center gap-2 rounded-xl bg-stone-100 px-3">
        <Search size={18} className="text-stone-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm sản phẩm..."
          className="w-full bg-transparent text-base outline-none"
        />
      </label>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {[{ id: "all", name: "Tất cả" }, ...categories].map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            className={`min-h-[36px] shrink-0 rounded-full px-3 text-sm ${
              categoryId === c.id ? "bg-green-700 text-white" : "bg-stone-100"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {products === null ? (
        <p className="text-sm text-stone-500">Đang tải...</p>
      ) : visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-500">Chưa có sản phẩm.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((p) => (
            <QuickEditRow
              key={`${p.id}-${p.updated_at}`}
              product={p}
              onSaved={upsert}
              onEdit={() => setEditing({ product: p })}
            />
          ))}
        </ul>
      )}

      <button
        onClick={() => setEditing({ product: null })}
        className="fixed bottom-4 left-1/2 z-30 flex min-h-[52px] -translate-x-1/2 items-center gap-2 rounded-full bg-green-700 px-6 font-semibold text-white shadow-lg"
      >
        <Plus size={20} /> Thêm sản phẩm
      </button>

      {toast && (
        <div className="fixed inset-x-0 bottom-20 z-50 mx-auto w-fit rounded-full bg-stone-900/90 px-4 py-2 text-sm text-white">
          ✓ {toast}
        </div>
      )}

      <BottomSheet open={editing !== null} onClose={closeSheet} title="Sản phẩm">
        {editing && (
          <ProductForm
            key={editing.product?.id ?? "new"}
            product={editing.product}
            categories={categories}
            onCategoryAdded={(c) => setCategories((list) => [...list, c])}
            onSaved={(p) => {
              upsert(p);
              setEditing(null);
            }}
          />
        )}
      </BottomSheet>
    </div>
  );
}
