"use client";

import { ORDER_STATUS_LABEL, type Order } from "@/types/database";
import { isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";

function dateTime(iso: string) {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Tải file .xlsx danh sách đơn để soạn hàng / ghi sổ. */
export async function exportOrdersXlsx(orders: Order[], fileLabel: string) {
  const XLSX = await import("xlsx");

  const rows = orders.map((o) => ({
    "Mã đơn": o.order_code,
    "Ngày giờ": dateTime(o.created_at),
    "Khách hàng": o.customer_name,
    "SĐT": o.customer_phone,
    "Địa chỉ": o.customer_address,
    "Hàng": o.items
      .map((i) => {
        const price = isMarketPrice(i.price) ? MARKET_PRICE_LABEL : `${i.price! * i.quantity}`;
        return `${i.name} (${i.unit}) x${i.quantity} - ${price}${i.item_note ? ` [${i.item_note}]` : ""}`;
      })
      .join("\n"),
    "Tạm tính (đ)": o.estimated_total,
    "Có món giá theo ngày": o.has_market_price_items ? "Có" : "",
    "Ghi chú": o.order_note ?? "",
    "Trạng thái": ORDER_STATUS_LABEL[o.status],
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [
    { wch: 10 }, { wch: 17 }, { wch: 18 }, { wch: 12 }, { wch: 30 },
    { wch: 45 }, { wch: 12 }, { wch: 10 }, { wch: 25 }, { wch: 12 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Đơn hàng");
  XLSX.writeFile(wb, `don-hang_${fileLabel}.xlsx`);
}
