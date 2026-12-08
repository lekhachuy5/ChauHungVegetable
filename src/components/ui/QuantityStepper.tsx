"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <div className="flex items-center rounded-full border border-stone-300">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Giảm"
        className="flex min-h-[44px] min-w-[44px] items-center justify-center text-stone-700 disabled:text-stone-300"
        disabled={value <= min}
      >
        <Minus size={18} />
      </button>
      <span className="min-w-8 text-center font-semibold tabular-nums">{value}</span>
      <button
        onClick={() => onChange(value + 1)}
        aria-label="Tăng"
        className="flex min-h-[44px] min-w-[44px] items-center justify-center text-stone-700"
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
