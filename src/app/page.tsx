import { Search } from "lucide-react";
import { Header } from "@/components/storefront/Header";

export default function StorefrontPage() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-3">
        <label className="flex min-h-[44px] items-center gap-2 rounded-xl bg-stone-100 px-3">
          <Search size={18} className="text-stone-500" />
          <input
            type="search"
            placeholder="Tìm rau, củ, trái cây..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>

        {/* TODO Phase 2: category pills, product grid (grid-cols-2 gap-3), bottom sheet, sticky cart bar */}
        <p className="mt-10 text-center text-sm text-stone-500">
          Danh sách sản phẩm sẽ có ở Phase 2.
        </p>
      </main>
    </>
  );
}
