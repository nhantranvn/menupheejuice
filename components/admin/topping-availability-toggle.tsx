"use client";

import { useState, useTransition } from "react";
import { BadgeX, CheckCircle2 } from "lucide-react";
import { toggleToppingAvailabilityAction } from "@/lib/actions/toppings";

type Props = {
  toppingId: string;
  toppingName: string;
  isActive: boolean;
};

export function ToppingAvailabilityToggle({ toppingId, toppingName, isActive }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        className={`inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm ${
          isActive ? "theme-btn-amber" : "theme-btn-emerald"
        }`}
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            const result = await toggleToppingAvailabilityAction({ toppingId, isActive: !isActive });
            setMessage(
              result.ok
                ? result.message ?? "Đã cập nhật trạng thái topping."
                : result.error ?? `Không thể cập nhật trạng thái topping ${toppingName}.`,
            );
          });
        }}
      >
        {isActive ? <BadgeX className="mr-1.5 h-3.5 w-3.5 shrink-0" /> : <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />}
        {isPending ? "Đang cập nhật..." : isActive ? "Tạm ẩn topping" : "Mở bán topping"}
      </button>

      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs">{message}</p> : null}
    </div>
  );
}
