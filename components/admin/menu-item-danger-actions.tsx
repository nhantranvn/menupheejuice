"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteMenuItemAction } from "@/lib/actions/menu-items";

type Props = {
  menuItemId: string;
  menuItemName: string;
};

export function MenuItemDangerActions({ menuItemId, menuItemName }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={isPending}
        className="theme-btn-danger inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        onClick={() => {
          const accepted = window.confirm(`Bạn có chắc muốn xóa món ${menuItemName}? Hành động này không thể hoàn tác.`);

          if (!accepted) {
            return;
          }

          setMessage(null);
          startTransition(async () => {
            const result = await deleteMenuItemAction({ menuItemId });
            setMessage(result.ok ? result.message ?? "Đã xóa món." : result.error ?? "Không thể xóa món lúc này.");
          });
        }}
      >
        <Trash2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />
        {isPending ? "Đang xóa..." : "Xóa món"}
      </button>

      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs">{message}</p> : null}
    </div>
  );
}
