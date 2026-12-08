"use client";

import { useEffect, useState } from "react";
import type { Settings } from "@/types/database";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export const DEFAULT_SETTINGS: Settings = {
  id: "default",
  shop_name: "Nông Sản Châu Hưng",
  zalo_phone: "0785555772",
  daily_banner: null,
  updated_at: "",
};

export type SettingsStatus = "sample" | "loading" | "ok" | "error";

/** Đọc bảng settings; nếu chưa cấu hình Supabase thì dùng dữ liệu mẫu. */
export function useSettings() {
  const configured = isSupabaseConfigured();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [status, setStatus] = useState<SettingsStatus>(configured ? "loading" : "sample");

  useEffect(() => {
    if (!configured) return;
    createClient()
      .from("settings")
      .select("*")
      .eq("id", "default")
      .single()
      .then(({ data, error }) => {
        if (data) {
          setSettings(data as Settings);
          setStatus("ok");
        } else {
          console.warn("Không đọc được bảng settings từ Supabase:", error);
          setStatus("error");
        }
      });
  }, [configured]);

  return { settings, status };
}
