"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus } from "lucide-react";
import { updateMenuItemImageAction } from "@/lib/actions/menu-items";

type Props = {
  menuItemId: string;
};

export function MenuItemImageForm({ menuItemId }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage(null);

        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
          const result = await updateMenuItemImageAction(formData);
          setMessage(result.ok ? result.message ?? "Đã cập nhật ảnh món." : result.error ?? "Không thể cập nhật ảnh món.");

          if (result.ok) {
            formRef.current?.reset();
          }
        });
      }}
    >
      <input type="hidden" name="menuItemId" value={menuItemId} />
      <input
        name="image"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="input-field h-11 cursor-pointer rounded-xl px-2.5 py-1.5 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-orange-500/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-orange-500"
        required
      />
      <button type="submit" className="button-secondary h-10 w-full px-4 py-1.5 text-xs sm:text-sm" disabled={isPending}>
        <ImagePlus className="mr-1.5 h-3.5 w-3.5" />
        {isPending ? "Đang tải ảnh..." : "Cập nhật ảnh món"}
      </button>
      {message ? <p className="surface-sub-box rounded-xl px-3 py-2 text-xs font-semibold">{message}</p> : null}
    </form>
  );
}
