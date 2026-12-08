"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-[480px] flex-col justify-end">
      <button aria-label="Đóng" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative max-h-[90vh] overflow-y-auto rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-4 pb-2 pt-3">
          <span className="mx-auto h-1.5 w-10 rounded-full bg-stone-300" />
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-2 top-1 flex min-h-[44px] min-w-[44px] items-center justify-center text-stone-500"
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
