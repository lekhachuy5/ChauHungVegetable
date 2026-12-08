"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export const DEFAULT_SETTINGS: Settings = {
  id: "default",
  shop_name: "Nông Sản Châu Hưng",
  zalo_phone: "0901234567",
  daily_banner: "Chưa kết nối Supabase – đây là dữ liệu mẫu.",
  updated_at: "",
};

/** Đọc bảng settings; nếu chưa cấu hình Supabase thì dùng dữ liệu mẫu. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    createClient()
      .from("settings")
      .select("*")
      .eq("id", "default")
      .single()
      .then(({ data }) => {
        if (data) setSettings(data as Settings);
      });
  }, []);

  return settings;
}
