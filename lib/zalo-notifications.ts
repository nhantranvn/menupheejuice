import "server-only";

import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const ZALO_BOT_API_BASE_URL = "https://bot-api.zaloplatforms.com";
const ZALO_MAX_MESSAGE_LENGTH = 2000;
const ZALO_REQUEST_TIMEOUT_MS = 8000;

export type ZaloOrderNotificationInput = {
  orderId: string;
  orderCode: number;
  customerName: string;
  phoneNumber: string;
  deliveryMethod: string;
  pickupTime?: string | null;
  deliveryAddress: string;
  note?: string | null;
  totalAmount: number;
  createdAt: Date;
  items: Array<{
    menuItemName: string;
    variantName: string;
    sizeMl?: number | null;
    quantity: number;
    unitPrice: number;
    note?: string | null;
    toppings: Array<{
      name: string;
      quantity: number;
      lineTotal: number;
    }>;
  }>;
};

function getZaloConfig() {
  const botToken = process.env.ZALO_BOT_TOKEN?.trim() || "";
  const chatId = process.env.ZALO_GROUP_CHAT_ID?.trim() || "";

  return { botToken, chatId };
}

export function isZaloOrderNotificationConfigured(): boolean {
  const { botToken, chatId } = getZaloConfig();
  return Boolean(botToken && chatId);
}

function getPublicAdminOrdersUrl(): string | null {
  const rawBaseUrl =
    process.env.AUTH_URL?.trim() ||
    (process.env.VERCEL_URL?.trim() ? `https://${process.env.VERCEL_URL.trim()}` : "");

  if (!rawBaseUrl) {
    return null;
  }

  const normalized = rawBaseUrl.replace(/\/+$/, "");

  if (/(^|\/\/)(localhost|127\.0\.0\.1)(:|\/|$)/i.test(normalized)) {
    return null;
  }

  return `${normalized}/admin/orders`;
}

function getDeliveryMethodLabel(deliveryMethod: string): string {
  switch (deliveryMethod) {
    case "STORE_BOOK_SHIPPER":
      return "Nhờ tiệm đặt xe giao";
    case "CUSTOMER_PICKUP":
      return "Khách tự đến tiệm lấy";
    case "CUSTOMER_BOOK_APP":
      return "Khách tự đặt app xe";
    default:
      return deliveryMethod;
  }
}

function truncateZaloMessage(text: string): string {
  if (text.length <= ZALO_MAX_MESSAGE_LENGTH) {
    return text;
  }

  const suffix = "\n...\n(Đơn quá dài, vui lòng xem đầy đủ trên trang Quản trị)";
  const maxHeadLength = Math.max(0, ZALO_MAX_MESSAGE_LENGTH - suffix.length);
  return `${text.slice(0, maxHeadLength)}${suffix}`;
}

export function formatNewOrderZaloMessage(input: ZaloOrderNotificationInput): string {
  const totalCups = input.items.reduce((sum, item) => sum + item.quantity, 0);
  const adminOrdersUrl = getPublicAdminOrdersUrl();

  const lines: string[] = [
    `🔔 ĐƠN HÀNG MỚI #${input.orderCode}`,
    `⏰ Thời gian: ${formatDateTime(input.createdAt)}`,
    `👤 Khách: ${input.customerName}`,
    `📞 SĐT: ${input.phoneNumber}`,
    `🚚 Hình thức: ${getDeliveryMethodLabel(input.deliveryMethod)}`,
    `📍 Giao/nhận: ${input.deliveryAddress}`,
    "--------------------",
    `🍹 Chi tiết món (${totalCups} ly):`,
  ];

  input.items.forEach((item, index) => {
    const sizeLabel = getMenuVariantDisplayName(item.variantName, item.sizeMl);
    const lineAmount = formatCurrency(item.quantity * item.unitPrice);
    lines.push(`${index + 1}. ${item.menuItemName} (${sizeLabel}) x${item.quantity} — ${lineAmount}`);

    if (item.toppings.length > 0) {
      const toppingsText = item.toppings
        .map((topping) => `${topping.name} x${topping.quantity} (+${formatCurrency(topping.lineTotal)})`)
        .join(", ");
      lines.push(`   + Topping: ${toppingsText}`);
    }

    if (item.note) {
      lines.push(`   * Ghi chú món: ${item.note}`);
    }
  });

  lines.push("--------------------");

  if (input.note) {
    lines.push(`📝 Ghi chú đơn: ${input.note}`);
  }

  lines.push(`💰 TỔNG TIỀN: ${formatCurrency(input.totalAmount)}`);

  if (adminOrdersUrl) {
    lines.push(`🔗 Xem đơn: ${adminOrdersUrl}`);
  }

  return truncateZaloMessage(lines.join("\n"));
}

async function sendZaloBotTextMessage(text: string) {
  const { botToken, chatId } = getZaloConfig();

  if (!botToken || !chatId) {
    return { ok: false as const, reason: "not-configured" as const };
  }

  const response = await fetch(`${ZALO_BOT_API_BASE_URL}/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: truncateZaloMessage(text),
    }),
    signal: AbortSignal.timeout(ZALO_REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    description?: string;
    message?: string;
    result?: {
      message_id?: string;
    };
  } | null;

  if (!response.ok || (data && data.ok === false)) {
    const detail = data?.description || data?.message || `HTTP ${response.status}`;
    throw new Error(`Không gửi được tin nhắn Zalo (${detail}).`);
  }

  return {
    ok: true as const,
    messageId: typeof data?.result?.message_id === "string" ? data.result.message_id : null,
  };
}

export async function sendNewOrderZaloNotification(input: ZaloOrderNotificationInput) {
  return sendZaloBotTextMessage(formatNewOrderZaloMessage(input));
}

export async function sendTestZaloNotification(senderLabel?: string | null) {
  const lines = [
    "🔔 TIN NHẮN THỬ NGHIỆM TỪ WEB ĐẶT HÀNG",
    `⏰ Thời gian: ${formatDateTime(new Date())}`,
    senderLabel ? `👤 Người gửi thử: ${senderLabel}` : null,
    "✅ Kết nối Bot với nhóm chat Zalo đang hoạt động bình thường!",
  ].filter((line): line is string => Boolean(line));

  return sendZaloBotTextMessage(lines.join("\n"));
}
