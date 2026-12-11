"use client";

import type { Order, OrderItem, Product } from "@/types/database";
import type { CartItem } from "@/store/cart";
import type { CustomerInfo } from "@/store/customer";
import { cartTotals } from "@/store/cart";
import { formatVnd, isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

/** "0901 234 567" / "+84901234567" → "0901234567" */
export function normalizePhone(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.startsWith("+84") ? "0" + digits.slice(3) : digits.replace(/\+/g, "");
}

export function isValidPhone(phone: string) {
  return /^0\d{9}$/.test(normalizePhone(phone));
}

function toOrderItem(i: CartItem): OrderItem {
  return {
    product_id: i.product_id,
    name: i.name,
    unit: i.unit,
    price: isMarketPrice(i.price) ? null : i.price,
    quantity: i.quantity,
    seasonal_note: i.seasonal_note,
    item_note: i.item_note.trim() || null,
  };
}

/** Lưu đơn qua RPC create_order, trả về mã đơn (vd "DH-1024"). */
export async function createOrder(info: CustomerInfo, items: CartItem[]) {
  const { total, hasMarketPriceItems } = cartTotals(items);
  const { data, error } = await createClient().rpc("create_order", {
    p_customer_name: info.name.trim(),
    p_customer_phone: normalizePhone(info.phone),
    p_customer_address: info.address.trim(),
    p_order_note: info.note.trim() || null,
    p_items: items.map(toOrderItem),
    p_estimated_total: total,
    p_has_market_price_items: hasMarketPriceItems,
  });
  if (error || typeof data !== "string") {
    throw new Error(error?.message ?? "Không tạo được đơn hàng");
  }
  return data;
}

function normalizeOrders(data: unknown): Order[] {
  return ((data ?? []) as Order[]).map((o) => ({
    ...o,
    estimated_total: Number(o.estimated_total),
  }));
}

export async function fetchOrdersByCodes(codes: string[]) {
  if (codes.length === 0) return [];
  const { data, error } = await createClient().rpc("get_orders_by_codes", { p_codes: codes });
  if (error) throw new Error(error.message);
  return normalizeOrders(data);
}

/** Tra cứu theo SĐT hoặc mã đơn (có hoặc không có dấu #). */
export async function findOrders(query: string) {
  const q = query.trim();
  const { data, error } = await createClient().rpc("find_orders", {
    p_query: /^\+?\d[\d\s.]*$/.test(q) ? normalizePhone(q) : q,
  });
  if (error) throw new Error(error.message);
  return normalizeOrders(data);
}

/**
 * Lấy giá, ghi chú mùa vụ, tình trạng hàng MỚI NHẤT cho các món.
 * Món đã ẩn hoặc hết hàng bị bỏ ra và trả về trong `unavailable`.
 */
export async function refreshItems(
  items: { product_id: string; name: string; quantity: number; item_note: string | null }[],
) {
  const ids = items.map((i) => i.product_id);
  const { data, error } = await createClient()
    .from("products")
    .select("*")
    .in("id", ids)
    .eq("is_active", true);
  if (error) throw new Error(error.message);

  const byId = new Map((data as Product[]).map((p) => [p.id, p]));
  const fresh: CartItem[] = [];
  const unavailable: string[] = [];

  for (const i of items) {
    const p = byId.get(i.product_id);
    if (!p || !p.in_stock) {
      unavailable.push(p?.name ?? i.name);
      continue;
    }
    fresh.push({
      product_id: p.id,
      name: p.name,
      unit: p.unit,
      price: p.price == null ? null : Number(p.price),
      seasonal_note: p.seasonal_note,
      image_url: p.image_url,
      quantity: i.quantity,
      item_note: i.item_note ?? "",
    });
  }
  return { items: fresh, unavailable };
}

export function orderViewUrl(code: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${window.location.origin}${base}/orders/?code=${encodeURIComponent(code)}`;
}

/** Tin nhắn gửi shop qua Zalo. */
export function buildOrderMessage(code: string, info: CustomerInfo, items: CartItem[]) {
  const { total, hasMarketPriceItems } = cartTotals(items);
  const line = "----------------------------";
  const lines = [
    `🛒 ĐƠN HÀNG MỚI #${code}`,
    line,
    `👤 Khách: ${info.name.trim()} - ${normalizePhone(info.phone)}`,
    `📍 Đ/c: ${info.address.trim()}`,
  ];
  if (info.note.trim()) lines.push(`📝 Ghi chú: ${info.note.trim()}`);
  lines.push(line, "📦 DANH SÁCH HÀNG:");

  items.forEach((i, idx) => {
    const amount = isMarketPrice(i.price) ? MARKET_PRICE_LABEL : formatVnd(i.price! * i.quantity);
    lines.push(`${idx + 1}. ${i.name} (${i.unit}) x${i.quantity} - ${amount}`);
    if (i.seasonal_note) lines.push(`   ⚠️ Lưu ý mùa vụ: ${i.seasonal_note}`);
    if (i.item_note.trim()) lines.push(`   ✏️ ${i.item_note.trim()}`);
  });

  lines.push(
    line,
    `💰 TẠM TÍNH: ${formatVnd(total)}${hasMarketPriceItems ? " (+ món giá theo ngày)" : ""}`,
    `🔗 Xem lại đơn: ${orderViewUrl(code)}`,
  );
  return lines.join("\n");
}

/** Copy vào clipboard; dùng textarea làm dự phòng cho trình duyệt cũ. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
