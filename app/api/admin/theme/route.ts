import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getThemeConfig, saveThemeConfig, ThemeType } from "@/lib/theme-manager";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getThemeConfig();
  return NextResponse.json(config);
}

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { activeTheme, enableFallingEffect, enableDecorations } = body;

    const validThemes: ThemeType[] = ["default", "christmas", "tet"];
    if (activeTheme && !validThemes.includes(activeTheme)) {
      return NextResponse.json({ error: "Giao diện không hợp lệ." }, { status: 400 });
    }

    const updated = await saveThemeConfig({
      activeTheme,
      enableFallingEffect: typeof enableFallingEffect === "boolean" ? enableFallingEffect : undefined,
      enableDecorations: typeof enableDecorations === "boolean" ? enableDecorations : undefined,
    });

    return NextResponse.json({ success: true, config: updated });
  } catch (error) {
    console.error("Failed to save theme config:", error);
    return NextResponse.json({ error: "Không thể lưu cấu hình giao diện." }, { status: 500 });
  }
}
