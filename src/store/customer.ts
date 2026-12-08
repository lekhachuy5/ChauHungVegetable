"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CustomerInfo = {
  name: string;
  phone: string;
  address: string;
  note: string;
};

type CustomerState = {
  info: CustomerInfo;
  /** Mã các đơn đã đặt trên máy này (my_orders) */
  myOrders: string[];
  setInfo: (info: Partial<CustomerInfo>) => void;
  addOrderCode: (code: string) => void;
};

export const useCustomer = create<CustomerState>()(
  persist(
    (set) => ({
      info: { name: "", phone: "", address: "", note: "" },
      myOrders: [],
      setInfo: (info) => set((s) => ({ info: { ...s.info, ...info } })),
      addOrderCode: (code) =>
        set((s) => ({ myOrders: [code, ...s.myOrders.filter((c) => c !== code)] })),
    }),
    { name: "my_orders" },
  ),
);
