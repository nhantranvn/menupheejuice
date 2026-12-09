"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteMenuCategoryAction } from "@/lib/actions/menu-items";

type Props = {
  categoryId: string;
  categoryName: string;
};

export function MenuCategoryDangerActions({ categoryId, categoryName }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        className="theme-btn-danger inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
        onClick={() => {
          const accepted = window.confirm(`Bạn có chắc muốn xóa danh mục ${categoryName}? Chỉ danh mục trống mới xóa được.`);

          if (!accepted) {
            return;
          }

          setMessage(null);
          startTransition(async () => {
            const result = await deleteMenuCategoryAction({ categoryId });
            setMessage(result.ok ? result.message ?? "Đã xóa danh mục." : result.error ?? "Không thể xóa danh mục lúc này.");
          });
        }}
      >
        <Trash2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />
        {isPending ? "Đang xóa..." : "Xóa danh mục"}
      </button>

      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs">{message}</p> : null}
    </div>
  );
}
