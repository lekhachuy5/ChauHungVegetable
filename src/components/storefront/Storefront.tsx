"use client";

import { useCallback, useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import type { Product } from "@/types/database";
import { normalizeVi, useCatalog } from "@/lib/catalog";
import { useCart } from "@/store/cart";
import { ProductCard } from "./ProductCard";
import { ProductSheet } from "./ProductSheet";
import { CartBar } from "./CartBar";

const ALL = "all";

export function Storefront() {
  const { categories, products, loading, error, isSample } = useCatalog();
  const add = useCart((s) => s.add);

  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string>(ALL);
  const [selected, setSelected] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = normalizeVi(query);
    return products
      .filter((p) => categoryId === ALL || p.category_id === categoryId)
      .filter((p) => !q || normalizeVi(p.name).includes(q))
      // Còn hàng lên trước
      .sort((a, b) => Number(b.in_stock) - Number(a.in_stock));
  }, [products, query, categoryId]);

  const usedCategories = useMemo(
    () => categories.filter((c) => products.some((p) => p.category_id === c.id)),
    [categories, products],
  );

  const addToCart = useCallback(
    (product: Product, quantity: number) => {
      add(product, quantity);
      setSelected(null);
      setToast(`Đã thêm ${quantity} ${product.unit} ${product.name}`);
      setTimeout(() => setToast(null), 1800);
    },
    [add],
  );
  const closeSheet = useCallback(() => setSelected(null), []);

  return (
    <main className="flex-1 pb-28">
      <div className="sticky top-0 z-10 space-y-2 bg-white px-4 pb-2 pt-3">
        <label className="flex min-h-[44px] items-center gap-2 rounded-xl bg-stone-100 px-3">
          <Search size={18} className="text-stone-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm rau, củ, trái cây..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {[{ id: ALL, name: "Tất cả" }, ...usedCategories].map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium ${
                categoryId === c.id
                  ? "bg-green-700 text-white"
                  : "bg-stone-100 text-stone-700"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4">
        {isSample && (
          <p className="mb-3 rounded-lg bg-stone-100 p-2 text-xs text-stone-500">
            Đang hiển thị hàng mẫu vì chưa kết nối Supabase.
          </p>
        )}
        {error && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-stone-100" />
            ))}
          </div>
        ) : error ? null : visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-stone-500">
            {products.length === 0 ? "Hôm nay shop chưa lên hàng." : "Không tìm thấy món phù hợp."}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {visible.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpen={() => setSelected(p)}
                onQuickAdd={() => addToCart(p, 1)}
              />
            ))}
          </div>
        )}
      </div>

      <ProductSheet product={selected} onClose={closeSheet} onAdd={addToCart} />

      {toast && (
        <div className="fixed inset-x-0 bottom-24 z-50 mx-auto flex w-fit max-w-[440px] items-center gap-2 rounded-full bg-stone-900/90 px-4 py-2 text-sm text-white">
          <CheckCircle2 size={16} className="text-green-400" /> {toast}
        </div>
      )}

      <CartBar />
    </main>
  );
}
