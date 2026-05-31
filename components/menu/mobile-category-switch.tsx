"use client";

import { useEffect, useState } from "react";

type MenuCategoryLink = {
  id: string;
  name: string;
};

type Props = {
  categories: MenuCategoryLink[];
};

export function MobileCategorySwitch({ categories }: Props) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id ?? "");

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

  return (
    <div className="sticky top-20 z-30 md:hidden">
      <div className="rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-[0_12px_30px_-24px_rgba(28,25,23,0.4)] backdrop-blur">
        <label htmlFor="mobile-menu-category" className="sr-only">
          Chọn danh mục
        </label>
        <select
          id="mobile-menu-category"
          className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base font-semibold text-stone-900 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
          value={selectedCategoryId}
          onChange={(event) => handleChange(event.target.value)}
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
