"use client";

import { useState, useTransition } from "react";
import { BadgeX, CheckCircle2 } from "lucide-react";
import { toggleMenuItemAvailabilityAction } from "@/lib/actions/menu-items";

type Props = {
  menuItemId: string;
  menuItemName: string;
  isAvailable: boolean;
};

export function MenuItemAvailabilityToggle({ menuItemId, menuItemName, isAvailable }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        className={`inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm ${
          isAvailable ? "theme-btn-amber" : "theme-btn-emerald"
        }`}
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            const result = await toggleMenuItemAvailabilityAction({ menuItemId, isAvailable: !isAvailable });
            setMessage(
              result.ok
                ? result.message ?? "Đã cập nhật trạng thái món."
                : result.error ?? `Không thể cập nhật trạng thái món ${menuItemName}.`,
            );
          });
        }}
      >
        {isAvailable ? <BadgeX className="mr-1.5 h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />}
        {isPending ? "Đang lưu..." : isAvailable ? "Báo hết hàng" : "Mở bán lại"}
      </button>

      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs">{message}</p> : null}
    </div>
  );
}
