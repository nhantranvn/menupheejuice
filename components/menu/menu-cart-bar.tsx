"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { formatCurrency } from "@/lib/utils";
import { ArrowRight, PhoneCall, ShoppingBag } from "lucide-react";

export function MenuCartBar() {
  const { itemCount, totalAmount } = useCart();
  const { activeTheme } = useTheme();

  if (itemCount === 0) {
    return null;
  }

  // Cấu hình style theo theme
  let wrapperClass = "border border-stone-700/80 bg-stone-900/95 text-white shadow-[0_12px_35px_rgba(0,0,0,0.5)]";
  let iconWrapClass = "bg-orange-600 text-white";
  let priceClass = "text-orange-400";
  let ctaBtnClass = "bg-orange-600 text-white hover:bg-orange-500 shadow-orange-600/30";

  if (activeTheme === "christmas") {
    wrapperClass = "border border-amber-400/40 bg-[#071910]/95 text-white shadow-[0_12px_35px_rgba(0,0,0,0.8)]";
    iconWrapClass = "border border-amber-300 bg-gradient-to-br from-red-600 to-rose-700 text-white shadow";
    priceClass = "text-amber-200";
    ctaBtnClass = "border border-amber-300/80 bg-gradient-to-r from-red-600 to-emerald-800 text-white hover:brightness-110 shadow-red-600/40";
  } else if (activeTheme === "tet") {
    wrapperClass = "border border-amber-400/50 bg-[#1a0205]/95 text-white shadow-[0_12px_40px_rgba(0,0,0,0.85)]";
    iconWrapClass = "border border-amber-300 bg-gradient-to-br from-red-600 via-rose-600 to-amber-700 text-amber-100 shadow-[0_2px_10px_rgba(225,29,72,0.5)]";
    priceClass = "text-amber-300";
    ctaBtnClass = "border border-amber-300 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white hover:brightness-110 shadow-[0_4px_16px_rgba(225,29,72,0.6)]";
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div
        className={`pointer-events-auto flex w-full max-w-lg items-center justify-between gap-3 rounded-full p-2 pl-3 backdrop-blur-md transition-all sm:gap-4 sm:p-2.5 sm:pl-4 ${wrapperClass}`}
      >
        {/* Phần bên trái: Icon giỏ hàng + Số món + Tổng tiền */}
        <Link href="/cart" className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-90 transition">
          <div className="relative">
            <span className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-95 ${iconWrapClass}`}>
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-black text-rose-950 shadow-sm">
              {itemCount}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-stone-300 sm:text-xs">
              {itemCount} món đã chọn
            </p>
            <p className={`text-base font-black leading-tight sm:text-lg ${priceClass}`}>
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </Link>

        {/* Phần bên phải: Nút gọi nhanh hotline + Nút xem giỏ hàng */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="tel:0984339499"
            title="Gọi quán: 0984 339 499"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-400/30 bg-white/10 text-stone-200 transition hover:bg-white/20 active:scale-95"
          >
            <PhoneCall className="h-4 w-4" />
          </a>

          <Link
            href="/cart"
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs sm:text-sm font-bold transition active:scale-95 ${ctaBtnClass}`}
          >
            <span>Xem giỏ hàng</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
