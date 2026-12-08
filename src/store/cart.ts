"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types/database";
import { isMarketPrice } from "@/lib/format";

export type CartItem = {
  product_id: string;
  name: string;
  unit: string;
  price: number | null;
  seasonal_note: string | null;
  image_url: string | null;
  quantity: number;
  item_note: string;
};

type CartState = {
  items: CartItem[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  setNote: (productId: string, note: string) => void;
  remove: (productId: string) => void;
  replaceAll: (items: CartItem[]) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (product, quantity = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.product_id === product.id);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.product_id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
              ),
            };
          }
          return {
            items: [
              ...s.items,
              {
                product_id: product.id,
                name: product.name,
                unit: product.unit,
                price: product.price,
                seasonal_note: product.seasonal_note,
                image_url: product.image_url,
                quantity,
                item_note: "",
              },
            ],
          };
        }),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.product_id !== productId)
              : s.items.map((i) => (i.product_id === productId ? { ...i, quantity } : i)),
        })),
      setNote: (productId, note) =>
        set((s) => ({
          items: s.items.map((i) => (i.product_id === productId ? { ...i, item_note: note } : i)),
        })),
      remove: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.product_id !== productId) })),
      replaceAll: (items) => set({ items }),
      clear: () => set({ items: [] }),
    }),
    { name: "cart" },
  ),
);

/** Tạm tính (chỉ món có giá cố định) + cờ có món "Giá theo ngày". */
export function cartTotals(items: CartItem[]) {
  let total = 0;
  let hasMarketPriceItems = false;
  for (const i of items) {
    if (isMarketPrice(i.price)) hasMarketPriceItems = true;
    else total += i.price! * i.quantity;
  }
  return { total, hasMarketPriceItems };
}
