import { AlertTriangle } from "lucide-react";

/** Hộp cảnh báo mùa vụ màu vàng, nổi bật. */
export function SeasonalAlert({ note }: { note: string }) {
  return (
    <div className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
      <div>
        <p className="font-semibold">Lưu ý mùa vụ hôm nay</p>
        <p>{note}</p>
      </div>
    </div>
  );
}
