import Link from "next/link";

export default function AdminHome() {
  return (
    <div className="space-y-3">
      <h1 className="text-lg font-bold">Bảng điều khiển</h1>
      <ul className="list-disc pl-5 text-sm text-stone-600">
        <li>
          <Link href="/admin/products" className="text-green-700 underline">Sản phẩm</Link> – sửa nhanh giá, đơn vị, còn hàng, ghi chú mùa vụ
        </li>
        <li>
          <Link href="/admin/orders" className="text-green-700 underline">Đơn hàng</Link> – lọc theo ngày/trạng thái, xuất Excel
        </li>
        <li>
          <Link href="/admin/settings" className="text-green-700 underline">Cài đặt</Link> – tên shop, SĐT Zalo, banner hằng ngày
        </li>
      </ul>
    </div>
  );
}
