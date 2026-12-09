"use client";

import { useState, type ComponentProps } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Palette, Utensils, PlusCircle, ShieldCheck, ArrowRight } from "lucide-react";
import { ThemeSettingsPanel } from "@/components/admin/theme-settings-panel";
import { CompactMenuManager } from "@/components/admin/compact-menu-manager";
import { CompactToppingManager } from "@/components/admin/compact-topping-manager";
import type { ThemeConfig } from "@/lib/theme-manager";

type TabKey = "theme" | "menu" | "toppings";

interface Props {
  initialConfig: ThemeConfig;
  categories: ComponentProps<typeof CompactMenuManager>["categories"];
  toppings: ComponentProps<typeof CompactToppingManager>["toppings"];
  defaultTab?: TabKey;
}

export function AdminSettingsHub({ initialConfig, categories, toppings, defaultTab = "theme" }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTabParam = (searchParams.get("tab") as TabKey) || defaultTab;
  const [activeTab, setActiveTab] = useState<TabKey>(
    activeTabParam === "menu" || activeTabParam === "toppings" ? activeTabParam : "theme"
  );

  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", tab);
    router.replace(`/admin/settings?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-5 py-2">
      {/* Header trang Cài đặt nhỏ gọn, tinh tế */}
      <section className="surface p-5 sm:p-6 shadow-md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-orange-600">
              Khu Vực Quản Trị Hệ Thống
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight">
              Cài đặt &amp; Quản trị Cửa hàng
            </h1>
            <p className="mt-1 text-xs sm:text-sm opacity-75 max-w-2xl">
              Tùy chỉnh giao diện mùa lễ hội, cập nhật món và quản lý topping tập trung tại một nơi.
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-gradient-to-r from-orange-500 to-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 transition shrink-0"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Mở trang Đơn hàng</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Thanh chuyển Tab con (Segmented Control Pills) */}
        <div className="mt-4 border-t border-stone-200/30 pt-3.5">
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => handleTabChange("theme")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm font-bold transition ${
                activeTab === "theme"
                  ? "bg-orange-600 text-white shadow-md ring-2 ring-orange-500/30"
                  : "surface-stat-box opacity-80 hover:opacity-100 hover:border-amber-400"
              }`}
            >
              <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">Giao diện</span>
              <span className="hidden sm:inline whitespace-nowrap">Giao diện &amp; Theme</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("menu")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm font-bold transition ${
                activeTab === "menu"
                  ? "bg-orange-600 text-white shadow-md ring-2 ring-orange-500/30"
                  : "surface-stat-box opacity-80 hover:opacity-100 hover:border-amber-400"
              }`}
            >
              <Utensils className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">Thực đơn ({categories.reduce((acc, c) => acc + c.items.length, 0)})</span>
              <span className="hidden sm:inline whitespace-nowrap">Thực đơn &amp; Món ({categories.reduce((acc, c) => acc + c.items.length, 0)})</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("toppings")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm font-bold transition ${
                activeTab === "toppings"
                  ? "bg-orange-600 text-white shadow-md ring-2 ring-orange-500/30"
                  : "surface-stat-box opacity-80 hover:opacity-100 hover:border-amber-400"
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="whitespace-nowrap">Topping ({toppings.length})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Nội dung tương ứng theo từng Tab con */}
      <main className="transition-all duration-200">
        {activeTab === "theme" && (
          <div className="animate-in fade-in duration-200">
            <ThemeSettingsPanel initialConfig={initialConfig} />
          </div>
        )}

        {activeTab === "menu" && (
          <div className="animate-in fade-in duration-200">
            <CompactMenuManager categories={categories} />
          </div>
        )}

        {activeTab === "toppings" && (
          <div className="animate-in fade-in duration-200">
            <CompactToppingManager toppings={toppings} />
          </div>
        )}
      </main>
    </div>
  );
}
