"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BellOff, Download, Loader2, MapPin, MessageCircle, Phone, RefreshCw } from "lucide-react";
import { ORDER_STATUS_LABEL, type Order, type OrderStatus } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatVnd, isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";
import { exportOrdersXlsx } from "@/lib/excel";
import { playNewOrderSound, unlockSound } from "@/lib/sound";

type Preset = "today" | "yesterday" | "week" | "custom";
const PRESETS: { id: Preset; label: string }[] = [
  { id: "today", label: "Hôm nay" },
  { id: "yesterday", label: "Hôm qua" },
  { id: "week", label: "Tuần này" },
  { id: "custom", label: "Chọn ngày" },
];
const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];
const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-blue-600 text-white",
  confirmed: "bg-amber-500 text-white",
  completed: "bg-green-600 text-white",
  cancelled: "bg-stone-400 text-white",
};
const POLL_MS = 20_000;

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function rangeFor(preset: Preset, from: string, to: string): [Date, Date] {
  const today = startOfDay(new Date());
  switch (preset) {
    case "today":
      return [today, addDays(today, 1)];
    case "yesterday":
      return [addDays(today, -1), today];
    case "week": {
      const monday = addDays(today, -((today.getDay() + 6) % 7));
      return [monday, addDays(monday, 7)];
    }
    case "custom": {
      const f = from ? new Date(`${from}T00:00:00`) : today;
      const t = to ? new Date(`${to}T00:00:00`) : f;
      return [f, addDays(t, 1)];
    }
  }
}

function timeOf(iso: string) {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}

export default function AdminOrdersPage() {
  const [preset, setPreset] = useState<Preset>("today");
  // Để trống = hôm nay (không gọi new Date() lúc render: Next prerender sẽ báo lỗi)
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const lastSeen = useRef<string | null>(null);
  const soundRef = useRef(false);

  const load = useCallback(() => {
    const [start, end] = rangeFor(preset, from, to);
    let q = createClient()
      .from("orders")
      .select("*")
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())
      .order("created_at", { ascending: false });
    if (status !== "all") q = q.eq("status", status);
    return q.then(({ data, error }) => {
      if (error) return setError("Không tải được đơn hàng.");
      setError(null);
      setOrders((data as Order[]).map((o) => ({ ...o, estimated_total: Number(o.estimated_total) })));
    });
  }, [preset, from, to, status]);

  useEffect(() => {
    void load();
  }, [load]);

  // Kiểm tra đơn mới mỗi 20 giây
  useEffect(() => {
    lastSeen.current ??= new Date().toISOString();
    const timer = setInterval(async () => {
      const { data } = await createClient()
        .from("orders")
        .select("created_at")
        .gt("created_at", lastSeen.current!)
        .order("created_at", { ascending: false });
      if (data && data.length > 0) {
        lastSeen.current = data[0].created_at;
        setNewCount((n) => n + data.length);
        if (soundRef.current) playNewOrderSound();
        navigator.vibrate?.([200, 100, 200]);
        void load();
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    document.title = newCount > 0 ? `(${newCount}) Đơn mới – Quản trị` : "Đơn hàng – Quản trị";
  }, [newCount]);

  async function changeStatus(order: Order, next: OrderStatus) {
    setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, status: next } : o)) ?? null);
    const { error } = await createClient().from("orders").update({ status: next }).eq("id", order.id);
    if (error) {
      alert("Không đổi được trạng thái. Thử lại.");
      void load();
    }
  }

  async function onExport() {
    if (!orders?.length) return;
    setExporting(true);
    const [start, end] = rangeFor(preset, from, to);
    const label =
      ymd(start) === ymd(addDays(end, -1)) ? ymd(start) : `${ymd(start)}_den_${ymd(addDays(end, -1))}`;
    try {
      await exportOrdersXlsx(orders, label);
    } finally {
      setExporting(false);
    }
  }

  const fixedTotal = orders?.reduce((s, o) => s + (o.status === "cancelled" ? 0 : o.estimated_total), 0) ?? 0;

  return (
    <div className="space-y-3">
      {newCount > 0 && (
        <button
          onClick={() => {
            setNewCount(0);
            setPreset("today");
            setStatus("all");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 p-3 font-semibold text-white"
        >
          <Bell size={18} /> Có {newCount} đơn mới – bấm để xem
        </button>
      )}

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => {
            if (!soundOn) {
              unlockSound();
              playNewOrderSound();
            }
            soundRef.current = !soundOn;
            setSoundOn(!soundOn);
          }}
          className={`flex min-h-[40px] items-center gap-1 rounded-full px-3 text-sm font-medium ${
            soundOn ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"
          }`}
        >
          {soundOn ? <Bell size={16} /> : <BellOff size={16} />}
          {soundOn ? "Đang bật âm báo đơn mới" : "Bấm để bật âm báo"}
        </button>
        <button
          onClick={() => void load()}
          aria-label="Tải lại"
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-stone-100"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPreset(p.id)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium ${
              preset === p.id ? "bg-green-700 text-white" : "bg-stone-100 text-stone-700"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {preset === "custom" && (
        <div className="flex items-center gap-2 text-sm">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
          <span>→</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
        </div>
      )}

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {(["all", ...STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 text-sm ${
              status === s ? "border-green-700 bg-green-50 font-semibold text-green-800" : "border-stone-200"
            }`}
          >
            {s === "all" ? "Tất cả" : ORDER_STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-stone-50 p-3 text-sm">
        <span>
          <b>{orders?.length ?? 0}</b> đơn · tạm tính <b>{formatVnd(fixedTotal)}</b>
        </span>
        <button
          onClick={onExport}
          disabled={!orders?.length || exporting}
          className="flex min-h-[40px] items-center gap-1 rounded-full bg-green-700 px-3 font-semibold text-white disabled:opacity-50"
        >
          {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} Xuất Excel
        </button>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {orders === null ? (
        <p className="text-sm text-stone-500">Đang tải...</p>
      ) : orders.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-500">Không có đơn nào.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="space-y-2 rounded-xl border border-stone-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">
                    #{o.order_code} <span className="font-normal text-stone-500">· {timeOf(o.created_at)}</span>
                  </p>
                  <p className="text-base font-semibold">{o.customer_name}</p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => changeStatus(o, e.target.value as OrderStatus)}
                  aria-label="Trạng thái"
                  className={`min-h-[36px] rounded-full px-2 text-sm font-semibold ${STATUS_STYLE[o.status]}`}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s} className="bg-white text-stone-900">
                      {ORDER_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
              </div>

              <p className="flex gap-1 text-sm text-stone-700">
                <MapPin size={16} className="mt-0.5 shrink-0" /> {o.customer_address}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${o.customer_phone}`}
                  className="flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-green-600 font-semibold text-white"
                >
                  <Phone size={16} /> Gọi {o.customer_phone}
                </a>
                <a
                  href={`https://zalo.me/${o.customer_phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-center gap-1 rounded-lg bg-blue-600 font-semibold text-white"
                >
                  <MessageCircle size={16} /> Zalo khách
                </a>
              </div>

              <ul className="space-y-0.5 rounded-lg bg-stone-50 p-2 text-sm">
                {o.items.map((i) => (
                  <li key={i.product_id}>
                    <div className="flex justify-between gap-2">
                      <span>
                        {i.name} ({i.unit}) <b>x{i.quantity}</b>
                      </span>
                      <span className={isMarketPrice(i.price) ? "text-amber-700" : ""}>
                        {isMarketPrice(i.price) ? MARKET_PRICE_LABEL : formatVnd(i.price! * i.quantity)}
                      </span>
                    </div>
                    {i.item_note && <p className="pl-2 text-xs text-stone-500">✏️ {i.item_note}</p>}
                  </li>
                ))}
              </ul>

              {o.order_note && <p className="text-sm">📝 {o.order_note}</p>}
              <p className="text-right text-sm">
                Tạm tính <b className="text-green-700">{formatVnd(o.estimated_total)}</b>
                {o.has_market_price_items && <span className="text-amber-700"> + món giá theo ngày</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
