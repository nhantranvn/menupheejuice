export const dynamic = "force-dynamic";

import Link from "next/link";
import { CheckCircle2, Clock3, MapPin, Phone, ReceiptText, UserRound } from "lucide-react";
import { auth } from "@/auth";
import { StatusBadge } from "@/components/admin/status-badge";
import { PaymentQrImage } from "@/components/orders/payment-qr-image";
import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";
import {
  buildPaymentQrUrl,
  buildTransferContent,
  FALLBACK_PAYMENT_QR_IMAGE,
  getPaymentRecipient,
  parsePaymentAmount,
} from "@/lib/payment-qr";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type OrderSuccessPageProps = {
  searchParams: {
    orderId?: string;
    orderCode?: string;
    totalAmount?: string;
  };
};

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
  const session = await auth();
  let order = null;

  if (searchParams.orderId) {
    try {
      order = await prisma.order.findUnique({
        where: { id: searchParams.orderId },
        include: {
          items: {
            include: {
              menuItem: {
                select: {
                  name: true,
                },
              },
              toppings: {
                select: {
                  name: true,
                  price: true,
                  quantity: true,
                  lineTotal: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error("OrderSuccessPage failed to load order", error);
    }
  }

  const resolvedOrderCode = order ? String(order.orderCode) : searchParams.orderCode;
  const totalAmount = order ? order.totalAmount : parsePaymentAmount(searchParams.totalAmount);
  const paymentRecipient = getPaymentRecipient();
  const paymentQrUrl = totalAmount
    ? buildPaymentQrUrl({
        amount: totalAmount,
        customerName: order?.customerName,
      })
    : null;
  const transferContent = buildTransferContent(order?.customerName);
  const totalItemQuantity = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 py-8 sm:py-10">
      <section className="surface overflow-hidden p-0">
        <div className="grid lg:grid-cols-[minmax(0,1.15fr)_360px]">
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="theme-banner-success inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" />
              <span>Đặt món thành công</span>
            </div>

            <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
              Quán đã nhận được đơn hàng của bạn.
            </h1>

            {/* Thông điệp hướng dẫn tương ứng theo cách nhận hàng */}
            {order?.deliveryMethod === "CUSTOMER_PICKUP" || order?.deliveryAddress.includes("Nhận tại quán") ? (
              <div className="theme-banner-success mt-4 rounded-2xl p-4 text-sm leading-relaxed">
                🏪 <b>Bạn chọn tự ghé quán lấy:</b> Quán đang chuẩn bị đồ uống cho bạn. Hãy ghé <b>36 ngõ 120 Trần Cung</b> sau khoảng <b>15-20 phút</b> để lấy đồ uống tươi ngon nhé!
              </div>
            ) : order?.deliveryMethod === "CUSTOMER_BOOK_APP" || order?.deliveryAddress.includes("Khách tự đặt app") ? (
              <div className="theme-banner-violet mt-4 rounded-2xl p-4 text-sm leading-relaxed">
                🚗 <b>Bạn chọn tự đặt app xe (Grab/Be/Xanh):</b> Vui lòng dặn tài xế khi đến đọc đúng <b>Mã đơn #{resolvedOrderCode}</b> hoặc tên <b>{order?.customerName}</b> để quán giao đúng món nhé!
              </div>
            ) : (
              <div className="theme-banner-info mt-4 rounded-2xl p-4 text-sm leading-relaxed">
                🛵 <b>Bạn chọn nhờ tiệm đặt xe giùm:</b> Quán sẽ tra cước xe máy trên app và liên hệ với bạn theo số <b>{order?.phoneNumber}</b> để xác nhận phí ship trước khi gọi xe nhé!
              </div>
            )}

            <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
              Mã đơn của bạn là{" "}
              <span className="font-semibold text-stone-950">{resolvedOrderCode ? `#${resolvedOrderCode}` : "đang được tạo"}</span>.
              Hãy lưu lại mã này để quán hỗ trợ tra cứu nhanh.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="surface-stat-box rounded-2xl px-4 py-4">
                <p className="text-sm opacity-75">Trạng thái</p>
                <div className="mt-2">{order ? <StatusBadge status={order.status} /> : <span className="text-sm font-medium">Đã ghi nhận</span>}</div>
              </div>
              <div className="surface-stat-box rounded-2xl px-4 py-4">
                <p className="text-sm opacity-75">Tổng thanh toán</p>
                <p className="mt-2 text-xl font-bold text-orange-500">{totalAmount ? formatCurrency(totalAmount) : "Đang cập nhật"}</p>
              </div>
              <div className="surface-stat-box rounded-2xl px-4 py-4">
                <p className="text-sm opacity-75">Thời gian tạo</p>
                <p className="mt-2 text-sm font-semibold">{order ? formatDateTime(order.createdAt) : "Vừa xong"}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/menu" className="button-primary justify-center">
                Đặt thêm món
              </Link>
              {session?.user ? (
                <Link href="/orders" className="button-secondary justify-center">
                  Xem đơn của tôi
                </Link>
              ) : (
                <Link href="/cart" className="button-secondary justify-center">
                  Quay lại giỏ hàng
                </Link>
              )}
            </div>
          </div>

          {totalAmount && paymentQrUrl ? (
            <aside className="surface-sub-box border-t border-stone-200 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">Quét mã để thanh toán</p>
              <p className="mt-3 text-sm leading-6 opacity-80">
                Cảm ơn bạn đã đặt hàng. Số tiền cần thanh toán cho đơn hàng là{" "}
                <span className="font-bold">{formatCurrency(totalAmount)}</span>.
              </p>

              <div className="theme-qr-box mt-5 rounded-[1.75rem] p-4 shadow-[0_18px_40px_-28px_rgba(28,25,23,0.28)]">
                <PaymentQrImage
                  src={paymentQrUrl}
                  fallbackSrc={FALLBACK_PAYMENT_QR_IMAGE}
                  alt="Mã QR thanh toán đơn hàng"
                  className="mx-auto aspect-square w-full rounded-[1.25rem] object-contain"
                />
              </div>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-3">
                  <dt className="text-stone-500">Ngân hàng</dt>
                  <dd className="text-right font-medium text-stone-900">{paymentRecipient.bankName}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-3">
                  <dt className="text-stone-500">Số tài khoản</dt>
                  <dd className="text-right font-medium text-stone-900">{paymentRecipient.accountNumber}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-3">
                  <dt className="text-stone-500">Chủ tài khoản</dt>
                  <dd className="text-right font-medium text-stone-900">{paymentRecipient.accountName}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-stone-500">Nội dung thanh toán</dt>
                  <dd className="max-w-[170px] text-right font-medium text-stone-900">{transferContent}</dd>
                </div>
              </dl>
            </aside>
          ) : null}
        </div>
      </section>

      {order ? (
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-stone-500">Chi tiết đơn hàng</p>
              <h2 className="mt-2 text-2xl font-bold text-stone-950">Đơn #{order.orderCode}</h2>
            </div>
            <div className="text-sm text-stone-500">
              Khách có thể xem lại thông tin món, địa chỉ nhận hàng và ghi chú ngay tại đây.
            </div>
          </div>

          <div className="grid gap-6 pt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-2xl bg-stone-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm text-stone-500">
                    <UserRound className="h-4 w-4" />
                    <span>Người nhận</span>
                  </div>
                  <p className="mt-2 font-semibold text-stone-950">{order.customerName}</p>
                </div>
                <div className="rounded-2xl bg-stone-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm text-stone-500">
                    <Phone className="h-4 w-4" />
                    <span>Số điện thoại</span>
                  </div>
                  <p className="mt-2 font-semibold text-stone-950">{order.phoneNumber}</p>
                </div>
                <div className="rounded-2xl bg-stone-50 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm text-stone-500">
                    <Clock3 className="h-4 w-4" />
                    <span>Thời gian tạo</span>
                  </div>
                  <p className="mt-2 font-semibold text-stone-950">{formatDateTime(order.createdAt)}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
                  <MapPin className="h-4 w-4 text-stone-500" />
                  <span>Địa chỉ nhận hàng</span>
                </div>
                <p className="mt-3 rounded-2xl bg-stone-50 px-4 py-4 text-sm leading-6 text-stone-700">{order.deliveryAddress}</p>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-stone-700">
                    <ReceiptText className="h-4 w-4 text-stone-500" />
                    <span>Danh sách món đã đặt</span>
                  </div>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-600">
                    Tổng số món: {totalItemQuantity}
                  </span>
                </div>
                <div className="mt-3 divide-y divide-stone-200 rounded-2xl border border-stone-200">
                  {order.items.map((item, index) => (
                    <div key={`${order.id}-${index}`} className="px-4 py-4 sm:px-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-950">
                            {item.menuItem.name} <span className="font-normal text-stone-500">• {getMenuVariantDisplayName(item.variantName)}</span>
                          </p>
                          <p className="mt-1 text-sm text-stone-500">Số lượng: {item.quantity}</p>
                          {item.toppings.length > 0 ? (
                            <p className="mt-2 text-sm leading-6 text-stone-500">
                              Topping: {item.toppings.map((topping) => `${topping.name} x${topping.quantity} (+${formatCurrency(topping.lineTotal)})`).join(", ")}
                            </p>
                          ) : null}
                          {item.note ? <p className="mt-2 text-sm text-stone-500">Ghi chú món: {item.note}</p> : null}
                        </div>
                        <p className="shrink-0 text-base font-semibold text-stone-950">{formatCurrency(item.quantity * item.unitPrice)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-2xl bg-stone-50 px-5 py-5">
                <p className="text-sm text-stone-500">Ghi chú đơn hàng</p>
                <p className="mt-3 text-sm leading-6 text-stone-700">{order.note || "Không có ghi chú cho đơn này."}</p>
              </div>

              <div className="theme-banner-warning rounded-2xl px-5 py-5">
                <p className="text-sm font-semibold opacity-85">Tổng thanh toán</p>
                <p className="mt-2 text-3xl font-bold">{formatCurrency(order.totalAmount)}</p>
                <p className="mt-2 text-sm leading-6 opacity-80">
                  Vui lòng giữ lại mã đơn và nội dung thanh toán để quán đối chiếu nhanh.
                </p>
              </div>
            </aside>
          </div>
        </section>
      ) : null}
    </div>
  );
}
