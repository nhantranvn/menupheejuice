"use client";

import React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { Sparkles, Gift, Truck } from "lucide-react";

interface CategoryPill {
  id: string;
  name: string;
}

export function MenuHeroBanner({ categories }: { categories: CategoryPill[] }) {
  const { activeTheme } = useTheme();

  if (activeTheme === "christmas") {
    return (
      <section className="relative overflow-hidden rounded-[2rem] border border-amber-400/30 bg-gradient-to-br from-[#0c2619] via-[#091f15] to-[#05140d] px-5 py-7 shadow-[0_20px_50px_rgba(0,0,0,0.5)] sm:px-8 sm:py-8 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-950/60 px-3.5 py-1 text-xs font-bold text-red-200">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Phiên Bản Mùa Lễ Hội 2026 • Phee Juice
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl text-amber-200">
              Merry Christmas &amp; Happy Season
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-stone-300">
              Khám phá thực đơn nước ép nguyên chất tươi mát với ưu đãi Giáng Sinh ngập tràn niềm vui và sự ấm áp!
            </p>
          </div>

          {/* Huy hiệu ưu đãi */}
          <div className="flex flex-wrap gap-2.5 pt-1 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/40 px-3 py-1.5 font-medium text-amber-300">
              <Gift className="h-4 w-4 text-amber-400" />
              Tặng Kẹo Gậy Bạc Hà cho đơn từ 99.000đ
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-950/40 px-3 py-1.5 font-semibold text-emerald-300">
              <Truck className="h-4 w-4 text-emerald-400" />
              Freeship 1km quanh cửa hàng
            </span>
          </div>

          {/* Danh mục pills */}
          <div className="hidden gap-2.5 overflow-x-auto pt-2 md:flex">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="shrink-0 rounded-full border border-amber-400/30 bg-[#103322]/80 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:border-amber-400 hover:bg-red-900/80 hover:text-white"
              >
                ★ {category.name}
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (activeTheme === "tet") {
    return (
      <section className="relative overflow-hidden rounded-[2rem] border border-amber-400/40 bg-gradient-to-br from-[#2b050b] via-[#1a0205] to-[#120104] px-5 py-7 shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:px-8 sm:py-8 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-950/70 px-3.5 py-1 text-xs font-bold text-amber-300">
            <Sparkles className="h-3 w-3 text-amber-300" />
            Khai Xuân Bính Ngọ 2026 • Vạn Sự Như Ý
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl text-amber-300">
              Tết Đong Đầy • Vạn Điều May
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-amber-100/90">
              Khai xuân rực rỡ với những ly nước ép tươi ngon nguyên chất, khởi đầu một năm mới dồi dào sức khỏe và tài lộc!
            </p>
          </div>

          {/* Huy hiệu ưu đãi Tết */}
          <div className="flex flex-wrap gap-2.5 pt-1 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-950/60 px-3 py-1.5 font-medium text-amber-200">
              🧧 Lì xì Voucher 15% cho đơn đầu năm
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-950/60 px-3 py-1.5 font-medium text-amber-300">
              🌸 Tặng bao lì xì may mắn cho đơn từ 88.000đ
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3 py-1.5 font-semibold text-emerald-300">
              <Truck className="h-4 w-4 text-emerald-400" />
              Freeship 1km quanh cửa hàng
            </span>
          </div>

          {/* Danh mục pills */}
          <div className="hidden gap-2.5 overflow-x-auto pt-2 md:flex">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="shrink-0 rounded-full border border-amber-400/40 bg-[#360810]/80 px-4 py-2 text-xs font-bold text-amber-200 transition hover:border-amber-300 hover:bg-rose-700 hover:text-white"
              >
                🧧 {category.name}
              </a>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Theme Mặc định
  return (
    <section className="rounded-[2rem] border border-stone-200 bg-white px-4 py-5 shadow-[0_16px_40px_-28px_rgba(28,25,23,0.35)] sm:px-6 sm:py-6">
      <p className="text-sm uppercase tracking-[0.2em] text-orange-600">PHEE JUICE MENU</p>
      <div className="mt-3 flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold text-stone-950 sm:text-4xl">Chạm vào món để chọn topping và size cốc</h1>
          <p className="mt-3 max-w-3xl text-stone-600">
            Khách có thể xem menu và đặt trực tiếp không cần đăng nhập. Món nào hết hàng vẫn sẽ hiện trong menu để dễ theo dõi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 font-semibold text-emerald-800 shadow-sm">
            <Truck className="h-4 w-4 text-emerald-600" />
            Freeship 1km quanh cửa hàng
          </span>
        </div>
        <div className="hidden gap-3 overflow-x-auto pb-1 md:flex">
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="shrink-0 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-orange-300 hover:text-orange-700"
            >
              {category.name}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
