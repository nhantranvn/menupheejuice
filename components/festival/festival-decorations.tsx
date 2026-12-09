"use client";

import React from "react";
import { useTheme } from "@/components/providers/theme-provider";

export function FestivalDecorations() {
  const { activeTheme, enableDecorations } = useTheme();

  if (!enableDecorations || activeTheme === "default") return null;

  if (activeTheme === "christmas") {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-around overflow-hidden px-4">
        {Array.from({ length: 18 }).map((_, i) => {
          const colors = [
            "bg-red-500 shadow-[0_0_12px_#ef4444]",
            "bg-emerald-400 shadow-[0_0_12px_#34d399]",
            "bg-amber-400 shadow-[0_0_12px_#fbbf24]",
            "bg-sky-400 shadow-[0_0_12px_#38bdf8]",
          ];
          const colorClass = colors[i % colors.length];
          const delay = (i % 4) * 0.3;

          return (
            <div key={i} className="relative flex flex-col items-center">
              <div className="h-2.5 w-0.5 bg-stone-700/60" />
              <div
                className={`h-3 w-3 rounded-full ${colorClass} animate-pulse`}
                style={{ animationDelay: `${delay}s`, animationDuration: "1.2s" }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTheme === "tet") {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-between px-6 sm:px-12">
        {/* Lồng đèn Hội An bên trái */}
        <div className="flex items-start gap-4">
          <div className="animate-swing flex flex-col items-center origin-top">
            <div className="h-4 w-0.5 bg-amber-600/80" />
            <div className="flex h-9 w-7 items-center justify-center rounded-2xl border border-amber-300 bg-gradient-to-b from-red-600 to-rose-700 text-[10px] font-bold text-amber-200 shadow-[0_4px_16px_rgba(225,29,72,0.6)]">
              Phúc
            </div>
            <div className="h-3 w-0.5 bg-amber-400" />
          </div>
          <div className="hidden animate-swing-slow flex-col items-center origin-top sm:flex">
            <div className="h-6 w-0.5 bg-amber-600/80" />
            <div className="flex h-8 w-6 items-center justify-center rounded-2xl border border-amber-300 bg-gradient-to-b from-amber-500 to-red-600 text-[9px] font-bold text-amber-100 shadow-[0_4px_14px_rgba(245,158,11,0.6)]">
              Lộc
            </div>
            <div className="h-2 w-0.5 bg-amber-400" />
          </div>
        </div>

        {/* Lồng đèn Hội An bên phải */}
        <div className="flex items-start gap-4">
          <div className="hidden animate-swing-slow flex-col items-center origin-top sm:flex">
            <div className="h-6 w-0.5 bg-amber-600/80" />
            <div className="flex h-8 w-6 items-center justify-center rounded-2xl border border-amber-300 bg-gradient-to-b from-amber-500 to-red-600 text-[9px] font-bold text-amber-100 shadow-[0_4px_14px_rgba(245,158,11,0.6)]">
              Thọ
            </div>
            <div className="h-2 w-0.5 bg-amber-400" />
          </div>
          <div className="animate-swing flex flex-col items-center origin-top">
            <div className="h-4 w-0.5 bg-amber-600/80" />
            <div className="flex h-9 w-7 items-center justify-center rounded-2xl border border-amber-300 bg-gradient-to-b from-red-600 to-rose-700 text-[10px] font-bold text-amber-200 shadow-[0_4px_16px_rgba(225,29,72,0.6)]">
              Tài
            </div>
            <div className="h-3 w-0.5 bg-amber-400" />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
