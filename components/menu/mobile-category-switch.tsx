"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { Sparkles } from "lucide-react";

type MenuCategoryLink = {
  id: string;
  name: string;
};

type Props = {
  categories: MenuCategoryLink[];
};

export function MobileCategorySwitch({ categories }: Props) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id ?? "");
  const [stickyTop, setStickyTop] = useState(134);
  const { activeTheme } = useTheme();

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) {
      return;
    }

    const updateTop = () => {
      setStickyTop(Math.ceil(header.getBoundingClientRect().height));
    };

    updateTop();
    const observer = new ResizeObserver(updateTop);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const currentHash = window.location.hash.replace("#", "");

    if (currentHash && categories.some((category) => category.id === currentHash)) {
      setSelectedCategoryId(currentHash);
    }
  }, [categories]);

  function handleChange(categoryId: string) {
    setSelectedCategoryId(categoryId);
    const target = document.getElementById(categoryId);

    if (!target) {
      return;
    }

    window.history.replaceState(null, "", `#${categoryId}`);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (categories.length <= 1) {
    return null;
  }

  let wrapperClass = "border border-stone-200 bg-white/95 shadow-[0_12px_30px_-24px_rgba(28,25,23,0.4)]";
  let selectClass = "border-stone-200 bg-stone-50 text-stone-900 focus:border-orange-400 focus:bg-white";
  let optionClass = "bg-white text-stone-900 py-2";
  let labelPrefix = null;

  if (activeTheme === "christmas") {
    wrapperClass = "border border-amber-400/25 bg-[#071910]/95 shadow-[0_10px_30px_rgba(0,0,0,0.6)]";
    selectClass = "border-amber-400/30 bg-[#0d281a] text-amber-100 font-semibold focus:border-amber-400";
    optionClass = "bg-[#071910] text-amber-100 py-2";
    labelPrefix = "🎄";
  } else if (activeTheme === "tet") {
    wrapperClass = "border border-amber-400/40 bg-[#160205]/95 shadow-[0_10px_35px_rgba(0,0,0,0.7)]";
    selectClass = "border-amber-400/40 bg-[#29050c] text-amber-200 font-bold focus:border-amber-300";
    optionClass = "bg-[#160205] text-amber-200 py-2";
    labelPrefix = "🧧";
  }

  return (
    <div className="sticky z-30 md:hidden" style={{ top: `${stickyTop}px` }}>
      <div className={`rounded-2xl p-2.5 backdrop-blur transition-colors ${wrapperClass}`}>
        <label htmlFor="mobile-menu-category" className="sr-only">
          Chọn danh mục
        </label>
        <div className="relative">
          <select
            id="mobile-menu-category"
            className={`w-full rounded-xl px-4 py-3 text-sm font-bold outline-none transition ${selectClass}`}
            value={selectedCategoryId}
            onChange={(event) => handleChange(event.target.value)}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id} className={optionClass}>
                {labelPrefix ? `${labelPrefix} ` : ""}{category.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
