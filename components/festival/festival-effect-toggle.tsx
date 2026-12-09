"use client";

import React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { Snowflake, Flower2 } from "lucide-react";

export function FestivalEffectToggle() {
  const { activeTheme, userEffectEnabled, toggleUserEffect } = useTheme();

  if (activeTheme === "default") return null;

  let btnClass = "border-amber-400/30 bg-[#0c2419] text-stone-200 hover:bg-[#123825]";
  if (activeTheme === "tet") {
    btnClass = "border-amber-400/40 bg-[#29050c] text-amber-200 hover:bg-[#380710] shadow-[0_2px_10px_rgba(225,29,72,0.4)]";
  }

  return (
    <button
      type="button"
      onClick={toggleUserEffect}
      title={userEffectEnabled ? "Nhấn để tắt hiệu ứng rơi" : "Nhấn để bật lại hiệu ứng rơi"}
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-95 ${btnClass}`}
    >
      {activeTheme === "christmas" ? (
        <Snowflake className={`h-5 w-5 text-sky-300 transition-transform ${userEffectEnabled ? "animate-spin" : "opacity-40"}`} />
      ) : (
        <Flower2 className={`h-5 w-5 text-amber-400 transition-transform ${userEffectEnabled ? "animate-pulse" : "opacity-40"}`} />
      )}
      {!userEffectEnabled && (
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-[#160205]" />
      )}
    </button>
  );
}
