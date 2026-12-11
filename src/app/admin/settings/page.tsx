"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Settings } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { isValidPhone, normalizePhone } from "@/lib/orders";

const BANNER_CHIPS = [
  "Hôm nay trời mưa, một số loại rau ăn lá giá nhỉnh hơn nhẹ mong khách thông cảm!",
  "Hàng hôm nay tươi đẹp, giá ổn định.",
  "Hôm nay shop nghỉ giao, đơn sẽ giao vào ngày mai.",
  "Có hàng đầu mùa, số lượng ít, khách đặt sớm nhé!",
];

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    createClient()
      .from("settings")
      .select("*")
      .eq("id", "default")
      .single()
      .then(({ data }) => setForm(data as Settings));
  }, []);

  if (!form) return <p className="text-sm text-stone-500">Đang tải...</p>;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (!isValidPhone(form.zalo_phone)) {
      return setMessage({ ok: false, text: "SĐT Zalo chưa đúng (10 số, bắt đầu bằng 0)." });
    }
    setSaving(true);
    const { error } = await createClient()
      .from("settings")
      .update({
        shop_name: form.shop_name.trim(),
        zalo_phone: normalizePhone(form.zalo_phone),
        daily_banner: form.daily_banner?.trim() || null,
      })
      .eq("id", "default");
    setSaving(false);
    setMessage(error ? { ok: false, text: "Lưu không thành công." } : { ok: true, text: "Đã lưu." });
  }

  const set = (patch: Partial<Settings>) => {
    setMessage(null);
    setForm({ ...form, ...patch });
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Tên shop</span>
        <input value={form.shop_name} onChange={(e) => set({ shop_name: e.target.value })} className="input" />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">SĐT Zalo của shop</span>
        <input
          value={form.zalo_phone}
          onChange={(e) => set({ zalo_phone: e.target.value })}
          type="tel"
          inputMode="tel"
          className="input"
        />
        <span className="text-xs text-stone-500">Dùng cho nút “Zalo” trên trang khách.</span>
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Thông báo hôm nay (banner)</span>
        <textarea
          value={form.daily_banner ?? ""}
          onChange={(e) => set({ daily_banner: e.target.value })}
          rows={3}
          className="input py-2"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {BANNER_CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => set({ daily_banner: c })}
            className="rounded-full bg-amber-50 px-3 py-1.5 text-left text-xs text-amber-900"
          >
            + {c}
          </button>
        ))}
      </div>

      {message && (
        <p className={`rounded-lg p-3 text-sm ${message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
          {message.text}
        </p>
      )}

      <button
        disabled={saving}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-green-700 font-semibold text-white disabled:opacity-60"
      >
        {saving && <Loader2 size={18} className="animate-spin" />} Lưu cài đặt
      </button>
    </form>
  );
}
