"use client";

import { useState, useTransition } from "react";
import { Trash2, Edit2 } from "lucide-react";
import { deleteToppingAction, upsertToppingAction } from "@/lib/actions/toppings";

type Props = {
  topping: {
    id: string;
    name: string;
    price: number;
    sortOrder: number;
    isActive: boolean;
  };
};

export function ToppingActions({ topping }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <form
        className="surface-sub-box space-y-3 rounded-2xl p-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(null);
          const formData = new FormData(event.currentTarget);
          startTransition(async () => {
            const result = await upsertToppingAction(formData);
            if (result.ok) {
              setIsEditing(false);
            }
            setMessage(result.ok ? result.message ?? "Đã lưu." : result.error ?? "Lỗi.");
          });
        }}
      >
        <input type="hidden" name="id" value={topping.id} />
        <div>
          <label className="text-xs font-medium opacity-75">Tên topping</label>
          <input name="name" defaultValue={topping.name} className="input-field mt-1 h-9 rounded-xl text-sm" required />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium opacity-75">Giá</label>
            <input name="price" type="number" defaultValue={topping.price} className="input-field mt-1 h-9 rounded-xl text-sm" required />
          </div>
          <div>
            <label className="text-xs font-medium opacity-75">Thứ tự</label>
            <input name="sortOrder" type="number" defaultValue={topping.sortOrder} className="input-field mt-1 h-9 rounded-xl text-sm" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium opacity-85">
          <input name="isActive" type="checkbox" defaultChecked={topping.isActive} className="h-3.5 w-3.5" />
          Đang phục vụ
        </label>
        <div className="flex gap-2">
          <button type="submit" disabled={isPending} className="button-primary h-9 flex-1 py-1 text-xs">
            Lưu
          </button>
          <button type="button" onClick={() => setIsEditing(false)} className="button-secondary h-9 flex-1 py-1 text-xs">
            Hủy
          </button>
        </div>
        {message ? <p className="text-xs opacity-80">{message}</p> : null}
      </form>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="button-secondary inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold sm:text-sm"
          onClick={() => setIsEditing(true)}
        >
          <Edit2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />
          Sửa
        </button>

        <button
          type="button"
          disabled={isPending}
          className="theme-btn-danger inline-flex h-10 w-full items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          onClick={() => {
            const accepted = window.confirm(`Bạn có chắc muốn xóa topping ${topping.name}?`);
            if (!accepted) return;
            setMessage(null);
            startTransition(async () => {
              const result = await deleteToppingAction({ toppingId: topping.id });
              setMessage(result.ok ? result.message ?? "Đã xóa." : result.error ?? "Lỗi.");
            });
          }}
        >
          <Trash2 className="mr-1.5 h-3.5 w-3.5 shrink-0" />
          {isPending ? "Đang xóa..." : "Xóa"}
        </button>
      </div>

      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs">{message}</p> : null}
    </div>
  );
}
