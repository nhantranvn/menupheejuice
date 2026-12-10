import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MIME_TYPES = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
]);

const MAX_CACHEABLE_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_CACHED_IMAGE_COUNT = 60;

type CachedImageAsset = {
  mimeType: string;
  data: Uint8Array;
};

const globalForImageCache = globalThis as unknown as {
  menuItemImageAssetCache?: Map<string, CachedImageAsset>;
};

function getImageCache() {
  globalForImageCache.menuItemImageAssetCache ??= new Map<string, CachedImageAsset>();
  return globalForImageCache.menuItemImageAssetCache;
}

function setCachedImage(fileName: string, asset: CachedImageAsset) {
  if (asset.data.byteLength > MAX_CACHEABLE_IMAGE_BYTES) {
    return;
  }

  const cache = getImageCache();

  if (cache.size >= MAX_CACHED_IMAGE_COUNT && !cache.has(fileName)) {
    const oldestKey = cache.keys().next().value;

    if (oldestKey) {
      cache.delete(oldestKey);
    }
  }

  cache.set(fileName, asset);
}

function buildPublicImageHeaders(mimeType: string) {
  return {
    "Content-Type": mimeType || "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    "CDN-Cache-Control": "public, max-age=31536000, immutable",
    "Vercel-CDN-Cache-Control": "public, max-age=31536000, immutable",
  };
}

type Props = {
  params: {
    fileName: string;
  };
};

export async function GET(_: Request, { params }: Props) {
  const fileName = path.basename(params.fileName);
  const absolutePath = path.join(process.cwd(), "public", "uploads", "menu-items", fileName);

  try {
    const fileBuffer = await readFile(absolutePath);
    const extension = path.extname(fileName).toLowerCase();

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": MIME_TYPES.get(extension) ?? "application/octet-stream",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    const cached = getImageCache().get(fileName);

    if (cached) {
      return new NextResponse(Buffer.from(cached.data), {
        headers: buildPublicImageHeaders(cached.mimeType),
      });
    }

    try {
      const asset = await prisma.menuItemImageAsset.findUnique({
        where: { fileName },
        select: {
          mimeType: true,
          data: true,
        },
      });

      if (asset) {
        const mimeType = asset.mimeType || "application/octet-stream";
        const data = Uint8Array.from(asset.data);
        setCachedImage(fileName, { mimeType, data });

        return new NextResponse(Buffer.from(data), {
          headers: buildPublicImageHeaders(mimeType),
        });
      }
    } catch (dbError) {
      console.error("Failed to read menu item image asset from PostgreSQL:", dbError);
    }

    return NextResponse.json({ error: "Không tìm thấy ảnh món." }, { status: 404 });
  }
}
