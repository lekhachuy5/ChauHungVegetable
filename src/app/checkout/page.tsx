"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { cartTotals, useCart, type CartItem } from "@/store/cart";
import { useCustomer } from "@/store/customer";
import { useSettings } from "@/lib/settings";
import { useHydrated } from "@/lib/use-hydrated";
import { formatVnd, isMarketPrice, MARKET_PRICE_LABEL } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  buildOrderMessage,
  copyText,
  createOrder,
  isValidPhone,
  normalizePhone,
  refreshItems,
} from "@/lib/orders";

type Done = { code: string; message: string; phone: string };

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { items, replaceAll, clear } = useCart();
  const { info, setInfo, addOrderCode } = useCustomer();
  const { settings } = useSettings();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState(false);
  const synced = useRef(false);

  // Cập nhật giá / ghi chú mùa vụ mới nhất cho giỏ (giỏ có thể đã để từ hôm trước).
  useEffect(() => {
    if (!hydrated || synced.current || items.length === 0 || !isSupabaseConfigured()) return;
    synced.current = true;
    refreshItems(items)
      .then(({ items: fresh, unavailable }) => {
        const changed = fresh.filter((f) => {
          const old = items.find((i) => i.product_id === f.product_id);
          return old && old.price !== f.price;
        });
        replaceAll(fresh);
        const msgs = [];
        if (unavailable.length) msgs.push(`Đã bỏ món tạm hết hàng: ${unavailable.join(", ")}.`);
        if (changed.length) msgs.push(`Giá hôm nay đã cập nhật: ${changed.map((c) => c.name).join(", ")}.`);
        if (msgs.length) setNotice(msgs.join(" "));
      })
      .catch(() => {
        /* lỗi mạng: vẫn cho đặt với giá trong giỏ */
      });
  }, [hydrated, items, replaceAll]);

  if (!hydrated) return null;

  if (done) {
    return (
      <SuccessView
        done={done}
        zaloPhone={settings.zalo_phone}
        copied={copied}
        onCopy={async () => setCopied(await copyText(done.message))}
      />
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
        <p className="text-stone-500">Giỏ hàng đang trống.</p>
        <Link href="/" className="flex min-h-[44px] items-center rounded-full bg-green-600 px-5 font-semibold text-white">
          Chọn hàng
        </Link>
      </main>
    );
  }

  const { total, hasMarketPriceItems } = cartTotals(items);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!info.name.trim() || !info.address.trim()) return setError("Vui lòng nhập họ tên và địa chỉ.");
    if (!isValidPhone(info.phone)) return setError("Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).");
    if (!isSupabaseConfigured()) return setError("Chưa kết nối Supabase nên chưa đặt hàng được.");

    setSubmitting(true);
    try {
      const orderItems: CartItem[] = items;
      const code = await createOrder(info, orderItems);
      const message = buildOrderMessage(code, info, orderItems);
      addOrderCode(code);
      clear();
      setDone({ code, message, phone: normalizePhone(info.phone) });
      window.scrollTo(0, 0);
    } catch {
      setError("Gửi đơn không thành công. Kiểm tra mạng rồi thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-stone-200 bg-white px-2 py-1">
        <button
          onClick={() => router.back()}
          aria-label="Quay lại"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-bold">Thông tin giao hàng</h1>
      </header>

      <form onSubmit={onSubmit} className="flex-1 space-y-4 px-4 py-4 pb-40">
        {notice && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{notice}</p>}

        <Field label="Họ tên" required>
          <input
            value={info.name}
            onChange={(e) => setInfo({ name: e.target.value })}
            autoComplete="name"
            className="input"
          />
        </Field>
        <Field label="Số điện thoại" required>
          <input
            value={info.phone}
            onChange={(e) => setInfo({ phone: e.target.value })}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="input"
          />
        </Field>
        <Field label="Địa chỉ giao hàng" required>
          <textarea
            value={info.address}
            onChange={(e) => setInfo({ address: e.target.value })}
            rows={2}
            autoComplete="street-address"
            className="input py-2"
          />
        </Field>
        <Field label="Ghi chú đơn hàng">
          <textarea
            value={info.note}
            onChange={(e) => setInfo({ note: e.target.value })}
            rows={2}
            placeholder="Vd: giao trước 10h, gọi trước khi tới"
            className="input py-2"
          />
        </Field>
        <p className="text-xs text-stone-500">Thông tin được lưu trên máy này cho lần đặt sau.</p>

        <section className="rounded-xl bg-stone-50 p-3">
          <h2 className="mb-2 text-sm font-semibold">Đơn hàng ({items.length} món)</h2>
          <ul className="space-y-1 text-sm">
            {items.map((i) => (
              <li key={i.product_id} className="flex justify-between gap-2">
                <span>
                  {i.name} ({i.unit}) x{i.quantity}
                </span>
                <span className={isMarketPrice(i.price) ? "text-amber-700" : ""}>
                  {isMarketPrice(i.price) ? MARKET_PRICE_LABEL : formatVnd(i.price! * i.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] space-y-2 border-t border-stone-200 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-stone-600">Tạm tính</span>
            <span className="text-right text-lg font-bold text-green-700">
              {formatVnd(total)}
              {hasMarketPriceItems && (
                <span className="block text-sm font-medium text-amber-700">+ Hàng tính giá theo ngày</span>
              )}
            </span>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-green-600 text-lg font-semibold text-white disabled:opacity-60"
          >
            {submitting && <Loader2 size={20} className="animate-spin" />}
            {submitting ? "Đang gửi đơn..." : "Đặt hàng"}
          </button>
        </div>
      </form>
    </>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">
        {label} {required && <span className="text-red-600">*</span>}
      </span>
      {children}
    </label>
  );
}

/**
 * Đặt hàng xong là xong: khách không phải làm gì thêm.
 * Nhắn Zalo cho shop chỉ là tùy chọn (dành cho khách quen thao tác).
 */
function SuccessView({
  done,
  zaloPhone,
  copied,
  onCopy,
}: {
  done: Done;
  zaloPhone: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col gap-5 px-5 py-10">
      <div className="text-center">
        <CheckCircle2 size={72} className="mx-auto text-green-600" />
        <h1 className="mt-3 text-2xl font-bold">Đặt hàng thành công!</h1>
        <p className="mt-1 text-lg">
          Mã đơn: <b>{done.code}</b>
        </p>
      </div>

      <p className="rounded-xl bg-green-50 p-4 text-center text-lg leading-relaxed text-green-900">
        Shop đã nhận đơn và sẽ <b>gọi điện hoặc nhắn Zalo</b> tới số <b>{done.phone}</b> để xác nhận.
        <br />
        Bạn không cần làm gì thêm.
      </p>

      <Link
        href="/"
        className="flex min-h-[56px] items-center justify-center rounded-full bg-green-600 text-lg font-semibold text-white"
      >
        Về trang chủ
      </Link>
      <Link
        href="/orders"
        className="flex min-h-[48px] items-center justify-center rounded-full border border-stone-300 text-base font-medium"
      >
        Xem đơn của tôi
      </Link>

      <details className="rounded-xl border border-stone-200 p-3 text-sm text-stone-600">
        <summary className="cursor-pointer">Muốn tự nhắn Zalo cho shop? (không bắt buộc)</summary>
        <div className="mt-3 space-y-2">
          <p>Bấm nút dưới, nội dung đơn được sao chép sẵn. Trong Zalo, nhấn giữ ô nhập tin → Dán → Gửi.</p>
          <a
            href={`https://zalo.me/${zaloPhone}`}
            onClick={onCopy}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-blue-600 font-semibold text-white"
          >
            <MessageCircle size={18} /> {copied ? "Đã sao chép – mở Zalo" : "Sao chép đơn & mở Zalo"}
          </a>
          <pre className="whitespace-pre-wrap break-words rounded-lg bg-stone-50 p-2 font-sans text-xs">
            {done.message}
          </pre>
        </div>
      </details>
    </main>
  );
}
