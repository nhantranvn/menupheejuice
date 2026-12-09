import { NextResponse } from "next/server";
import { getThemeConfig } from "@/lib/theme-manager";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = await getThemeConfig();
  return NextResponse.json(config, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
