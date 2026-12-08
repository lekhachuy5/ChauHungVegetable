import { Header } from "@/components/storefront/Header";

export default function MyOrdersPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-4">
        <h1 className="text-lg font-bold">Đơn của tôi</h1>
        {/* TODO Phase 3: list đơn từ localStorage (my_orders), tra cứu theo SĐT / mã đơn, nút "Đặt lại đơn này" */}
        <p className="mt-6 text-sm text-stone-500">Lịch sử đơn hàng sẽ có ở Phase 3.</p>
      </main>
    </>
  );
}
