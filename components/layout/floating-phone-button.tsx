"use client";

import { usePathname } from "next/navigation";
import { PhoneCall } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";

const PHONE_NUMBER = "0984339499";
const PHONE_LABEL = "0984 339 499";

export function FloatingPhoneButton() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { activeTheme } = useTheme();

  // 1. Không hiển thị khi ở giỏ hàng, trang admin, hoặc trang thanh toán
  if (pathname === "/cart" || pathname.startsWith("/admin") || pathname.startsWith("/orders")) {
    return null;
  }

  // 2. Khi giỏ hàng ĐÃ CÓ MÓN: thanh MenuCartBar đã tích hợp nút gọi nhanh, nên ẩn nút nổi này để tránh xung đột giao diện
  if (itemCount > 0) {
    return null;
  }

  // Cấu hình màu theo theme
  let buttonClass = "bg-emerald-500 text-white shadow-[0_10px_25px_rgba(16,185,129,0.6)] hover:bg-emerald-600";
  if (activeTheme === "christmas") {
    buttonClass = "border border-amber-300/80 bg-gradient-to-br from-red-600 to-rose-700 text-white shadow-[0_8px_25px_rgba(220,38,38,0.6)] hover:brightness-110";
  } else if (activeTheme === "tet") {
    buttonClass = "border border-amber-300 bg-gradient-to-br from-red-600 via-rose-600 to-amber-700 text-amber-100 shadow-[0_8px_25px_rgba(225,29,72,0.65)] hover:brightness-110";
  }

  return (
    <a
      href={`tel:${PHONE_NUMBER}`}
      aria-label={`Gọi hotline quán ${PHONE_LABEL}`}
      title={`Gọi hotline: ${PHONE_LABEL}`}
      className={`fixed bottom-5 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full transition-all active:scale-95 md:bottom-8 md:left-8 ${buttonClass}`}
    >
      <PhoneCall className="h-5 w-5 animate-pulse" />
    </a>
  );
}
