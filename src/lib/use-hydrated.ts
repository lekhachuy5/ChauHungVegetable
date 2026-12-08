"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false khi render trên server / lần hydrate đầu, true sau đó.
 * Dùng cho phần đọc từ localStorage (giỏ hàng) để tránh lệch HTML khi hydrate.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
