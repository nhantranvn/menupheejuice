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
    try {
      const asset = await prisma.menuItemImageAsset.findUnique({
        where: { fileName },
        select: {
          mimeType: true,
          data: true,
        },
      });

      if (asset) {
        return new NextResponse(Buffer.from(asset.data), {
          headers: {
            "Content-Type": asset.mimeType || "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch (dbError) {
      console.error("Failed to read menu item image asset from PostgreSQL:", dbError);
    }

    return NextResponse.json({ error: "Không tìm thấy ảnh món." }, { status: 404 });
  }
}
