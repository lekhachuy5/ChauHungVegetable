"use client";

export const SEASONAL_CHIPS = [
  "Giá cao hơn bình thường",
  "Hàng hơi nhỏ/xấu do thời tiết",
  "Hàng đầu mùa",
];
export const UNIT_CHIPS = ["kg", "bó", "túi", "trái", "con", "chục", "nải"];

/** "45.000" → 45000; rỗng / 0 → null ("Giá theo ngày") */
export function parsePrice(text: string): number | null {
  const n = Number(text.replace(/[^\d]/g, ""));
  return n > 0 ? n : null;
}
export function priceToText(price: number | null) {
  return price == null ? "" : new Intl.NumberFormat("vi-VN").format(price);
}

export function PriceInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => onChange(priceToText(parsePrice(e.target.value)))}
        inputMode="numeric"
        placeholder="Để trống = Giá theo ngày"
        className="input pr-7"
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500">đ</span>
    </div>
  );
}

export function SeasonalNoteInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ghi chú mùa vụ / thời tiết (không bắt buộc)"
        className="input"
      />
      <div className="flex flex-wrap gap-1.5">
        {SEASONAL_CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(value.trim() ? `${value.trim()}, ${c.toLowerCase()}` : c)}
            className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-900"
          >
            + {c}
          </button>
        ))}
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600"
          >
            Xóa ghi chú
          </button>
        )}
      </div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-[40px] items-center gap-2 text-sm"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-green-600" : "bg-stone-300"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
      {label}
    </button>
  );
}
