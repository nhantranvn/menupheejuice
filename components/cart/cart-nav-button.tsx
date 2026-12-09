"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";

export function CartNavButton() {
  const { itemCount } = useCart();
  const { activeTheme } = useTheme();

  let buttonClass = "border-stone-200 bg-white text-stone-700 hover:border-orange-300 hover:text-orange-600";
  let badgeClass = "bg-orange-600 text-white";

  if (activeTheme === "christmas") {
    buttonClass = "border-amber-400/40 bg-gradient-to-br from-red-600 to-emerald-800 text-white shadow-md hover:scale-105";
    badgeClass = "bg-amber-400 text-stone-950 font-bold";
  } else if (activeTheme === "tet") {
    buttonClass = "border-amber-400/50 bg-gradient-to-br from-red-600 via-rose-600 to-amber-700 text-amber-200 shadow-[0_4px_16px_rgba(225,29,72,0.5)] hover:scale-105";
    badgeClass = "bg-amber-400 text-rose-950 font-black shadow-sm";
  }

  return (
    <Link
      href="/cart"
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-95 ${buttonClass}`}
      title="Xem giỏ hàng"
    >
      <ShoppingBag className="h-5 w-5" />
      {itemCount > 0 ? (
        <span className={`absolute -right-1 -top-1 inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1 text-[11px] font-bold ${badgeClass}`}>
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
