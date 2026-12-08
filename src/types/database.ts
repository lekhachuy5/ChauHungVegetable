export type Settings = {
  id: string;
  shop_name: string;
  zalo_phone: string;
  daily_banner: string | null;
  updated_at: string;
};

export type Category = {
  id: string;
  name: string;
  sort_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  unit: string;
  /** null = "Giá theo ngày" */
  price: number | null;
  seasonal_note: string | null;
  description: string | null;
  image_url: string | null;
  category_id: string | null;
  in_stock: boolean;
  is_active: boolean;
  updated_at: string;
};

export type OrderItem = {
  product_id: string;
  name: string;
  unit: string;
  price: number | null;
  quantity: number;
  seasonal_note: string | null;
  item_note: string | null;
};

export type OrderStatus = "new" | "confirmed" | "completed" | "cancelled";

export type Order = {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  order_note: string | null;
  items: OrderItem[];
  estimated_total: number;
  has_market_price_items: boolean;
  status: OrderStatus;
  created_at: string;
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Mới",
  confirmed: "Đã chốt Zalo",
  completed: "Đã giao",
  cancelled: "Hủy",
};
