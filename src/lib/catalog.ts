"use client";

import { useEffect, useState } from "react";
import type { Category, Product } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const SAMPLE_CATEGORIES: Category[] = [
  { id: "c1", name: "Rau ăn lá", sort_order: 1, created_at: "" },
  { id: "c2", name: "Củ quả", sort_order: 2, created_at: "" },
  { id: "c3", name: "Trái cây", sort_order: 3, created_at: "" },
];

function sample(
  id: string,
  name: string,
  unit: string,
  price: number | null,
  category_id: string,
  seasonal_note: string | null = null,
  in_stock = true,
): Product {
  return {
    id, name, unit, price, category_id, seasonal_note, in_stock,
    description: null, image_url: null, is_active: true, updated_at: "",
  };
}

const SAMPLE_PRODUCTS: Product[] = [
  sample("p1", "Rau muống", "bó", 15000, "c1", "Mưa nhiều, giá nhỉnh hơn bình thường"),
  sample("p2", "Cải ngọt", "bó", 12000, "c1"),
  sample("p3", "Mồng tơi", "bó", 10000, "c1", "Hàng hơi nhỏ do thời tiết", false),
  sample("p4", "Cà chua", "kg", 35000, "c2"),
  sample("p5", "Khoai lang mật", "kg", null, "c2", "Giá theo chợ hôm nay"),
  sample("p6", "Xoài cát Hòa Lộc", "kg", 85000, "c3", "Hàng đầu mùa, trái chưa đều"),
  sample("p7", "Bưởi da xanh", "trái", null, "c3"),
];

type CatalogState = {
  categories: Category[];
  products: Product[];
  loading: boolean;
  error: string | null;
  isSample: boolean;
};

/** Danh mục + sản phẩm đang bán. Chưa cấu hình Supabase thì dùng dữ liệu mẫu. */
export function useCatalog(): CatalogState {
  const configured = isSupabaseConfigured();
  const [state, setState] = useState<CatalogState>(
    configured
      ? { categories: [], products: [], loading: true, error: null, isSample: false }
      : {
          categories: SAMPLE_CATEGORIES,
          products: SAMPLE_PRODUCTS,
          loading: false,
          error: null,
          isSample: true,
        },
  );

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("products").select("*").eq("is_active", true).order("name"),
    ]).then(([cats, prods]) => {
      setState({
        categories: (cats.data ?? []) as Category[],
        products: ((prods.data ?? []) as Product[]).map((p) => ({
          ...p,
          price: p.price == null ? null : Number(p.price),
        })),
        loading: false,
        error: cats.error || prods.error ? "Không tải được danh sách hàng từ Supabase. Kiểm tra đã chạy supabase/schema.sql và seed.sql chưa." : null,
        isSample: false,
      });
    });
  }, [configured]);

  return state;
}

/** Bỏ dấu để tìm "rau muong" ra "Rau muống". */
export function normalizeVi(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}
