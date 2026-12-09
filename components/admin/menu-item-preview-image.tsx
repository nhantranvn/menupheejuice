"use client";

import { useMemo, useState } from "react";
import { ImagePlus } from "lucide-react";
import { resolveMenuItemImageUrl } from "@/lib/menu-item-images";
import { cn } from "@/lib/utils";

type Props = {
  imageUrl: string | null;
  name: string;
  className?: string;
};

export function MenuItemPreviewImage({ imageUrl, name, className }: Props) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const resolvedImageUrl = useMemo(() => resolveMenuItemImageUrl(imageUrl), [imageUrl]);
  const imageFailed = Boolean(resolvedImageUrl && failedImageUrl === resolvedImageUrl);

  if (!resolvedImageUrl || imageFailed) {
    return (
      <div
        className={cn(
          "flex aspect-square w-full items-center justify-center rounded-2xl bg-stone-100 p-2 text-center text-stone-500",
          className,
        )}
      >
        <div>
          <ImagePlus className="mx-auto h-6 w-6 opacity-70" />
          <p className="mt-1 text-[10px] font-medium leading-tight opacity-75">Chưa có ảnh</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("aspect-square w-full overflow-hidden rounded-2xl bg-stone-100", className)}>
      <img
        src={resolvedImageUrl}
        alt={name}
        className="h-full w-full object-cover object-center"
        onError={() => setFailedImageUrl(resolvedImageUrl)}
      />
    </div>
  );
}
