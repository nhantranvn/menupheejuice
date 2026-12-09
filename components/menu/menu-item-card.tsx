"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { MenuItemConfigurator } from "@/components/menu/menu-item-configurator";
import { MENU_DESCRIPTION_BY_NAME } from "@/lib/menu-descriptions";
import { resolveMenuItemImageUrl } from "@/lib/menu-item-images";
import { formatCurrency } from "@/lib/utils";

type Props = {
  item: {
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    isAvailable: boolean;
    variants: Array<{
      id: string;
      name: string;
      sizeMl: number;
      price: number;
    }>;
  };
  toppings: Array<{
    id: string;
    name: string;
    price: number;
  }>;
};

export function MenuItemCard({ item, toppings }: Props) {
  const [imageFailed, setImageFailed] = useState(false);
  const { items } = useCart();
  const { activeTheme } = useTheme();
  const baseVariant = item.variants.find((variant) => variant.sizeMl === 500) ?? item.variants[0];
  const displayDescription = MENU_DESCRIPTION_BY_NAME[item.name] ?? item.description ?? "Chọn topping và up size L khi mở món này.";
  const resolvedImageUrl = useMemo(() => resolveMenuItemImageUrl(item.imageUrl), [item.imageUrl]);
  const selectedCount = items.reduce((sum, cartItem) => (cartItem.menuItemId === item.id ? sum + cartItem.quantity : sum), 0);

  // Thiết lập phong cách theo từng theme
  let cardBgClass = "border-b border-stone-200 bg-white sm:rounded-[1.75rem] sm:border sm:px-4 sm:shadow-sm";
  let titleColorClass = "text-stone-950";
  let descColorClass = "text-stone-500";
  let priceColorClass = "text-stone-950";
  let buttonClass = item.isAvailable
    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
    : "bg-stone-300 text-white shadow-none";

  if (activeTheme === "christmas") {
    cardBgClass = "border-b border-amber-400/20 bg-[#0f2b1d]/90 sm:rounded-[1.75rem] sm:border sm:border-amber-400/30 sm:px-4 sm:shadow-md";
    titleColorClass = "text-white";
    descColorClass = "text-stone-300";
    priceColorClass = "text-amber-300";
    buttonClass = item.isAvailable
      ? "bg-gradient-to-r from-red-600 to-rose-600 border border-amber-300/40 text-white shadow-lg shadow-red-500/40"
      : "bg-stone-700 text-stone-400";
  } else if (activeTheme === "tet") {
    cardBgClass = "border-b border-amber-400/30 bg-[#26050b]/90 sm:rounded-[1.75rem] sm:border sm:border-amber-400/40 sm:px-4 sm:shadow-md";
    titleColorClass = "text-amber-100";
    descColorClass = "text-amber-200/70";
    priceColorClass = "text-amber-300";
    buttonClass = item.isAvailable
      ? "bg-gradient-to-r from-red-600 to-rose-600 border border-amber-400 text-amber-100 shadow-lg shadow-rose-600/40"
      : "bg-stone-800 text-stone-500";
  }

  return (
    <article className={`py-4 last:border-b-0 transition ${cardBgClass} ${item.isAvailable ? "" : "opacity-80"}`}>
      <MenuItemConfigurator
        item={item}
        toppings={toppings}
        disabled={!item.isAvailable}
        trigger={
          <div className="flex w-full items-center gap-4 text-left">
            <div className="relative aspect-[11/13] w-28 shrink-0 overflow-hidden rounded-[1.2rem] bg-stone-950/40 sm:w-32">
              {resolvedImageUrl && !imageFailed ? (
                <img
                  src={resolvedImageUrl}
                  alt={item.name}
                  className="h-full w-full object-cover object-center"
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <div className="flex h-full items-center justify-center px-3 text-center text-sm font-medium text-stone-400">
                  {item.name}
                </div>
              )}

              {/* Tag lễ hội */}
              {activeTheme === "christmas" && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-red-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                  🎄 Noel
                </span>
              )}
              {activeTheme === "tet" && (
                <span className="absolute top-1.5 left-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 border border-amber-400/60 px-2 py-0.5 text-[10px] font-bold text-amber-200 shadow">
                  🧧 Tết 2026
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`line-clamp-2 text-[1.2rem] font-bold leading-tight sm:text-2xl ${titleColorClass}`}>
                  {item.name}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    item.isAvailable
                      ? activeTheme === "default"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40"
                      : "bg-stone-500/20 text-stone-400"
                  }`}
                >
                  {item.isAvailable ? "Đang phục vụ" : "Hết hàng"}
                </span>
              </div>
              <p className={`mt-1.5 line-clamp-2 text-xs leading-5 sm:text-base ${descColorClass}`}>
                {displayDescription}
              </p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <p className={`text-[1.4rem] font-extrabold leading-none sm:text-[1.8rem] ${priceColorClass}`}>
                    {formatCurrency(baseVariant?.price ?? 0)}
                  </p>
                  <p className="mt-1.5 text-xs opacity-70">
                    {item.isAvailable ? "Chạm để thêm topping & size" : "Tạm hết hàng"}
                  </p>
                </div>
                <span
                  className={`inline-flex h-12 min-w-12 shrink-0 items-center justify-center rounded-full px-3 text-base font-bold transition hover:scale-105 active:scale-95 ${
                    selectedCount > 0
                      ? "border-2 border-amber-400 bg-white text-stone-900 shadow-md"
                      : buttonClass
                  }`}
                >
                  {selectedCount > 0 ? selectedCount : <Plus className="h-6 w-6" />}
                </span>
              </div>
            </div>
          </div>
        }
      />
    </article>
  );
}
