import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isZaloOrderNotificationConfigured, sendTestZaloNotification } from "@/lib/zalo-notifications";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!isZaloOrderNotificationConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Server chưa cấu hình ZALO_BOT_TOKEN hoặc ZALO_GROUP_CHAT_ID trong .env.",
      },
      { status: 503 },
    );
  }

  try {
    await sendTestZaloNotification(session.user.name ?? session.user.email ?? "Admin");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send Zalo test message", error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Không thể gửi tin nhắn thử tới nhóm Zalo.",
      },
      { status: 502 },
    );
  }
}
