"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import type { Order } from "@/types/database";
import { useCustomer } from "@/store/customer";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/lib/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { fetchOrdersByCodes, findOrders, refreshItems } from "@/lib/orders";
import { OrderCard } from "./OrderCard";

export function MyOrders() {
  const router = useRouter();
  const params = useSearchParams();
  const codeParam = params.get("code");
  const hydrated = useHydrated();
  const myOrders = useCustomer((s) => s.myOrders);
  const { items: cartItems, replaceAll } = useCart();

  const [mine, setMine] = useState<Order[] | null>(null);
  const [query, setQuery] = useState(codeParam ?? "");
  const [results, setResults] = useState<Order[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reordering, setReordering] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  // Đơn đã đặt trên máy này
  useEffect(() => {
    if (!hydrated || !configured) return;
    fetchOrdersByCodes(myOrders)
      .then(setMine)
      .catch(() => setError("Không tải được đơn hàng. Thử tải lại trang."));
  }, [hydrated, configured, myOrders]);

  // Mở từ link trong tin nhắn Zalo: /orders/?code=DH-1024
  useEffect(() => {
    if (!codeParam || !configured) return;
    findOrders(codeParam)
      .then(setResults)
      .catch(() => setError("Không tra cứu được đơn."));
  }, [codeParam, configured]);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      setResults(await findOrders(query));
    } catch {
      setError("Không tra cứu được đơn. Kiểm tra mạng rồi thử lại.");
    } finally {
      setSearching(false);
    }
  }

  async function reorder(order: Order) {
    if (cartItems.length > 0 && !confirm("Giỏ hàng hiện tại sẽ được thay bằng các món của đơn này. Tiếp tục?")) {
      return;
    }
    setReordering(order.order_code);
    try {
      // Luôn lấy giá, ghi chú mùa vụ, tình trạng hàng của HÔM NAY
      const { items, unavailable } = await refreshItems(order.items);
      if (items.length === 0) {
        alert("Các món trong đơn này hôm nay đều tạm hết hàng.");
        return;
      }
      replaceAll(items);
      if (unavailable.length) alert(`Hôm nay tạm hết: ${unavailable.join(", ")}. Các món còn lại đã vào giỏ.`);
      router.push("/cart");
    } catch {
      alert("Không đặt lại được. Kiểm tra mạng rồi thử lại.");
    } finally {
      setReordering(null);
    }
  }

  if (!configured) {
    return <p className="p-4 text-sm text-stone-500">Chưa kết nối Supabase nên chưa xem được đơn.</p>;
  }

  return (
    <main className="flex-1 space-y-5 px-4 py-4">
      <h1 className="text-lg font-bold">Đơn của tôi</h1>

      <form onSubmit={onSearch} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tra cứu bằng SĐT hoặc mã đơn"
          className="input"
        />
        <button
          aria-label="Tra cứu"
          disabled={searching}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-green-700 text-white disabled:opacity-60"
        >
          {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
        </button>
      </form>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {results && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-600">Kết quả tra cứu</h2>
          {results.length === 0 ? (
            <p className="text-sm text-stone-500">Không tìm thấy đơn nào.</p>
          ) : (
            results.map((o) => (
              <OrderCard
                key={o.id}
                order={o}
                highlight={o.order_code === codeParam}
                reordering={reordering === o.order_code}
                onReorder={() => reorder(o)}
              />
            ))
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-600">Đơn đã đặt trên máy này</h2>
        {mine === null ? (
          <p className="text-sm text-stone-500">Đang tải...</p>
        ) : mine.length === 0 ? (
          <p className="text-sm text-stone-500">
            Chưa có đơn nào. Đặt trên máy khác? Tra cứu bằng số điện thoại ở trên.
          </p>
        ) : (
          mine.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              reordering={reordering === o.order_code}
              onReorder={() => reorder(o)}
            />
          ))
        )}
      </section>
    </main>
  );
}
