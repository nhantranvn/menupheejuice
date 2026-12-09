"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { updateMenuItemImageAction } from "@/lib/actions/menu-items";

type Props = {
  menuItemId: string;
};

const TARGET_DIRECT_UPLOAD_BYTES = 1.2 * 1024 * 1024;
const MAX_SAFE_SERVER_ACTION_BYTES = 4.2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function loadImageElement(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (error) => {
      URL.revokeObjectURL(objectUrl);
      reject(error);
    };
    img.src = objectUrl;
  });
}

async function optimizeMenuImageFile(file: File): Promise<File> {
  if (file.size <= TARGET_DIRECT_UPLOAD_BYTES) {
    return file;
  }

  try {
    const img = await loadImageElement(file);
    const maxSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);

    if (!maxSide) {
      return file;
    }

    const scale = maxSide > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / maxSide : 1;
    const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");

    if (!context) {
      return file;
    }

    context.drawImage(img, 0, 0, width, height);

    const candidateTypes: Array<{ mimeType: string; extension: string }> = [
      { mimeType: "image/webp", extension: ".webp" },
      { mimeType: "image/jpeg", extension: ".jpg" },
    ];

    let bestBlob: Blob | null = null;
    let bestExtension = ".jpg";

    for (const candidate of candidateTypes) {
      for (const quality of [0.85, 0.72]) {
        const blob = await canvasToBlob(canvas, candidate.mimeType, quality);
        if (blob && blob.type === candidate.mimeType) {
          if (!bestBlob || blob.size < bestBlob.size) {
            bestBlob = blob;
            bestExtension = candidate.extension;
          }
          if (blob.size <= TARGET_DIRECT_UPLOAD_BYTES) {
            break;
          }
        }
      }
      if (bestBlob && bestBlob.size <= TARGET_DIRECT_UPLOAD_BYTES) {
        break;
      }
    }

    if (!bestBlob || bestBlob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "menu-item";
    return new File([bestBlob], `${baseName}${bestExtension}`, {
      type: bestBlob.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export function MenuItemImageForm({ menuItemId }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        setStatus(null);

        const rawFormData = new FormData(event.currentTarget);
        const rawImage = rawFormData.get("image");

        startTransition(async () => {
          try {
            if (!(rawImage instanceof File) || rawImage.size === 0) {
              setStatus({ ok: false, text: "Vui lòng chọn một file ảnh hợp lệ." });
              return;
            }

            const optimizedFile = await optimizeMenuImageFile(rawImage);
            if (optimizedFile.size > MAX_SAFE_SERVER_ACTION_BYTES) {
              setStatus({
                ok: false,
                text: "Ảnh sau khi tối ưu vẫn vượt quá 4MB. Vui lòng chọn ảnh có dung lượng nhỏ hơn.",
              });
              return;
            }

            const payload = new FormData();
            payload.set("menuItemId", menuItemId);
            payload.set("image", optimizedFile);

            const result = await updateMenuItemImageAction(payload);
            setStatus({
              ok: result.ok,
              text: result.ok ? result.message ?? "Đã cập nhật ảnh món." : result.error ?? "Không thể cập nhật ảnh món.",
            });

            if (result.ok) {
              formRef.current?.reset();
              router.refresh();
            }
          } catch (error) {
            setStatus({
              ok: false,
              text: error instanceof Error ? error.message : "Không thể tải ảnh lên máy chủ.",
            });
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
      {status ? (
        <p
          className={`surface-sub-box rounded-xl px-3 py-2 text-xs font-semibold ${
            status.ok ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {status.text}
        </p>
      ) : null}
    </form>
  );
}
