"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, PlusCircle } from "lucide-react";
import { ManualToppingForm } from "@/components/admin/manual-topping-form";
import { ToppingAvailabilityToggle } from "@/components/admin/topping-availability-toggle";
import { ToppingActions } from "@/components/admin/topping-actions";
import { formatCurrency } from "@/lib/utils";

type ToppingItem = {
  id: string;
  name: string;
  price: number;
  isActive: boolean;
  sortOrder: number;
};

interface Props {
  toppings: ToppingItem[];
}

export function CompactToppingManager({ toppings }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Thanh điều khiển trên cùng */}
      <div className="surface flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold">
            <span>Danh sách Topping</span>
            <span className="surface-sub-box rounded-full px-2.5 py-0.5 text-xs font-bold text-amber-500">
              {toppings.length} loại
            </span>
          </h3>
          <p className="mt-0.5 text-xs opacity-75">
            Quản lý các loại trân châu, thạch, topping ăn kèm cho đồ uống
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-gradient-to-r from-orange-500 to-amber-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 sm:self-auto"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>{showAddForm ? "Đóng form thêm" : "Thêm topping mới"}</span>
          {showAddForm ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Form thêm topping collapsible */}
      {showAddForm && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
          <ManualToppingForm />
        </div>
      )}

      {/* Danh sách topping dạng Compact Grid */}
      {toppings.length === 0 ? (
        <div className="surface rounded-2xl p-8 text-center text-sm opacity-75">
          Chưa có topping nào. Bấm nút &quot;Thêm topping mới&quot; ở trên để bổ sung.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {toppings.map((topping) => (
            <div
              key={topping.id}
              className="surface-stat-box flex flex-col justify-between gap-3 rounded-2xl p-3.5 transition hover:border-amber-400/50 sm:p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-bold sm:text-base">{topping.name}</h4>
                    <p className="mt-0.5 text-base font-black text-amber-500 sm:text-lg">
                      {formatCurrency(topping.price)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        topping.isActive ? "theme-btn-emerald" : "theme-btn-amber"
                      }`}
                    >
                      {topping.isActive ? "Đang bán" : "Tạm ẩn"}
                    </span>
                    <span className="surface-sub-box rounded-full px-2 py-0.5 text-[10px] font-semibold opacity-75">
                      Thứ tự: {topping.sortOrder}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-stone-200/30 pt-2.5">
                <ToppingAvailabilityToggle
                  toppingId={topping.id}
                  toppingName={topping.name}
                  isActive={topping.isActive}
                />
                <ToppingActions topping={topping} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
