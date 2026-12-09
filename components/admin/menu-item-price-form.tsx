"use client";

import { useState, useTransition } from "react";
import { Banknote } from "lucide-react";
import { updateMenuItemPricesAction } from "@/lib/actions/menu-items";
import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";

type Props = {
  menuItemId: string;
  variants: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

export function MenuItemPriceForm({ menuItemId, variants }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [prices, setPrices] = useState<Record<string, number>>(
    variants.reduce((acc, v) => ({ ...acc, [v.id]: v.price }), {}),
  );

  return (
    <div className="space-y-2">
      <div className="surface-sub-box rounded-2xl p-3">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider opacity-70">Cập nhật giá bán</p>
        <div className="grid gap-2">
          {variants.map((variant) => (
            <div key={variant.id} className="flex items-center gap-2.5">
              <label htmlFor={`price-${variant.id}`} className="min-w-[68px] text-xs font-medium opacity-85">
                {getMenuVariantDisplayName(variant.name)}
              </label>
              <div className="relative flex-1">
                <input
                  id={`price-${variant.id}`}
                  type="number"
                  value={prices[variant.id]}
                  onChange={(e) => setPrices((prev) => ({ ...prev, [variant.id]: Number(e.target.value) }))}
                  className="input-field h-9 rounded-xl py-1.5 pr-8 text-xs sm:text-sm"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium opacity-60">đ</span>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={isPending}
          className="button-secondary mt-3 h-9 w-full py-1.5 text-xs font-semibold sm:h-10 sm:text-sm"
          onClick={() => {
            setMessage(null);
            startTransition(async () => {
              const result = await updateMenuItemPricesAction({
                menuItemId,
                variants: variants.map((v) => ({ id: v.id, price: prices[v.id] })),
              });
              setMessage(result.ok ? result.message ?? "Đã lưu giá." : result.error ?? "Lỗi cập nhật.");
            });
          }}
        >
          <Banknote className="mr-1.5 h-3.5 w-3.5" />
          {isPending ? "Đang lưu..." : "Lưu thay đổi giá"}
        </button>
      </div>

      {message ? (
        <p
          className={`rounded-xl px-3 py-2 text-xs font-medium ${
            message.includes("Lỗi") ? "theme-btn-danger" : "surface-sub-box"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
