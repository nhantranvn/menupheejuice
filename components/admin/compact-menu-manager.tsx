"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, PlusCircle } from "lucide-react";
import { InitializeStarterMenuButton } from "@/components/admin/initialize-starter-menu-button";
import { ManualMenuItemForm } from "@/components/admin/manual-menu-item-form";
import { MenuCategoryDangerActions } from "@/components/admin/menu-category-danger-actions";
import { MenuItemAvailabilityToggle } from "@/components/admin/menu-item-availability-toggle";
import { MenuItemDangerActions } from "@/components/admin/menu-item-danger-actions";
import { MenuItemImageForm } from "@/components/admin/menu-item-image-form";
import { MenuItemPriceForm } from "@/components/admin/menu-item-price-form";
import { MenuItemPreviewImage } from "@/components/admin/menu-item-preview-image";
import { STARTER_MENU, STARTER_MENU_TOTAL_ITEMS } from "@/lib/constants/starter-menu";

function hasCatalogImage(imageUrl: string | null) {
  return Boolean(imageUrl && !imageUrl.startsWith("https://placehold.co/"));
}

type CategoryWithItems = {
  id: string;
  name: string;
  sortOrder: number;
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    isAvailable: boolean;
    variants: Array<{
      id: string;
      name: string;
      price: number;
      sizeMl: number | null;
      sortOrder: number;
    }>;
  }>;
};

interface Props {
  categories: CategoryWithItems[];
}

export function CompactMenuManager({ categories }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");

  const visibleCategories = categories.filter((category) => category.items.length > 0);
  const emptyCategories = categories.filter((category) => category.items.length === 0);
  const totalItems = visibleCategories.reduce((sum, category) => sum + category.items.length, 0);
  const itemsWithCatalogImages = visibleCategories.reduce(
    (sum, category) => sum + category.items.filter((item) => hasCatalogImage(item.imageUrl)).length,
    0,
  );
  const targetImageCount = STARTER_MENU.reduce(
    (sum, category) => sum + category.items.filter((item) => hasCatalogImage(item.imageUrl ?? null)).length,
    0,
  );
  const remainingStarterItems = Math.max(STARTER_MENU_TOTAL_ITEMS - totalItems, 0);
  const needsStarterSync = remainingStarterItems > 0 || itemsWithCatalogImages < targetImageCount;

  const filteredCategories =
    selectedCategoryId === "ALL"
      ? visibleCategories
      : visibleCategories.filter((cat) => cat.id === selectedCategoryId);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Thống kê nhanh 4 thẻ mini */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="surface-stat-box rounded-2xl p-3 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">Tổng số món</p>
          <p className="mt-1 text-xl font-black text-amber-500 sm:text-2xl">{totalItems}</p>
        </div>
        <div className="surface-stat-box rounded-2xl p-3 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">Mục tiêu gốc</p>
          <p className="mt-1 text-xl font-black sm:text-2xl">{STARTER_MENU_TOTAL_ITEMS}</p>
        </div>
        <div className="surface-stat-box rounded-2xl p-3 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">Có ảnh thật</p>
          <p className="mt-1 text-xl font-black text-emerald-500 sm:text-2xl">{itemsWithCatalogImages}</p>
        </div>
        <div className="surface-stat-box rounded-2xl p-3 text-center shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">Còn thiếu</p>
          <p className="mt-1 text-xl font-black text-rose-500 sm:text-2xl">{remainingStarterItems}</p>
        </div>
      </div>

      {/* Nút đồng bộ nếu cần */}
      {needsStarterSync && (
        <InitializeStarterMenuButton
          currentCount={totalItems}
          targetCount={STARTER_MENU_TOTAL_ITEMS}
          currentImageCount={itemsWithCatalogImages}
          targetImageCount={targetImageCount}
        />
      )}

      {/* Thanh điều khiển: Bộ lọc danh mục + Nút thêm món */}
      <div className="surface rounded-2xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider opacity-75">Lọc theo danh mục</p>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>{showAddForm ? "Đóng form thêm món" : "Thêm món mới"}</span>
            {showAddForm ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategoryId("ALL")}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              selectedCategoryId === "ALL"
                ? "bg-orange-600 text-white shadow-sm"
                : "surface-sub-box opacity-85 hover:opacity-100 hover:border-amber-400"
            }`}
          >
            Tất cả ({totalItems})
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                selectedCategoryId === cat.id
                  ? "bg-orange-600 text-white shadow-sm"
                  : "surface-sub-box opacity-85 hover:opacity-100 hover:border-amber-400"
              }`}
            >
              {cat.name} ({cat.items.length})
            </button>
          ))}
        </div>
      </div>

      {/* Form thêm món mới dạng Collapsible */}
      {showAddForm && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
          <ManualMenuItemForm categories={visibleCategories.map((category) => ({ id: category.id, name: category.name }))} />
        </div>
      )}

      {/* Danh mục rỗng cần dọn nếu có */}
      {emptyCategories.length > 0 && (
        <section className="surface rounded-2xl p-4">
          <p className="text-xs font-bold uppercase text-orange-500">Dọn danh mục rỗng (0 món)</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {emptyCategories.map((category) => (
              <div key={category.id} className="surface-sub-box flex items-center gap-3 rounded-xl px-3 py-2 text-xs">
                <span className="font-semibold">{category.name}</span>
                <MenuCategoryDangerActions categoryId={category.id} categoryName={category.name} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Danh sách món ăn theo danh mục */}
      <div className="space-y-5">
        {filteredCategories.map((category) => (
          <section key={category.id} className="surface space-y-4 rounded-3xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-stone-200/40 pb-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-500">Danh mục</span>
                <h3 className="truncate text-lg font-bold sm:text-xl">{category.name}</h3>
              </div>
              <span className="surface-sub-box shrink-0 rounded-full px-3 py-1 text-xs font-bold">
                {category.items.length} món
              </span>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              {category.items.map((item) => (
                <article
                  key={item.id}
                  className="surface-stat-box flex flex-col justify-between gap-3.5 rounded-2xl p-3.5 transition hover:border-amber-400/60 sm:p-4"
                >
                  <div className="space-y-3">
                    {/* Hàng đầu: Ảnh vuông cố định + Thông tin món */}
                    <div className="flex items-start gap-3">
                      <div className="h-20 w-20 shrink-0 sm:h-24 sm:w-24">
                        <MenuItemPreviewImage
                          imageUrl={item.imageUrl}
                          name={item.name}
                          className="h-full w-full rounded-2xl"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-start justify-between gap-1.5">
                          <h4 className="line-clamp-2 text-sm font-bold leading-snug sm:text-base">{item.name}</h4>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.isAvailable ? "theme-btn-emerald" : "theme-btn-amber"
                            }`}
                          >
                            {item.isAvailable ? "Đang phục vụ" : "Hết hàng"}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-xs leading-relaxed opacity-75">
                          {item.description || "Chưa có mô tả món"}
                        </p>
                      </div>
                    </div>

                    {/* Khối cập nhật giá bán */}
                    <MenuItemPriceForm menuItemId={item.id} variants={item.variants} />
                  </div>

                  {/* Khối thao tác ảnh & trạng thái / xóa */}
                  <div className="space-y-2.5 border-t border-stone-200/30 pt-3">
                    <MenuItemImageForm menuItemId={item.id} />
                    <div className="grid grid-cols-2 gap-2">
                      <MenuItemAvailabilityToggle
                        menuItemId={item.id}
                        menuItemName={item.name}
                        isAvailable={item.isAvailable}
                      />
                      <MenuItemDangerActions menuItemId={item.id} menuItemName={item.name} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
