import { Bike, Car, Store } from "lucide-react";
import { StatusBadge } from "@/components/admin/status-badge";
import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import type { OrderStatus } from "@prisma/client";

type Props = {
  order: {
    id: string;
    orderCode: number;
    customerName: string;
    phoneNumber: string;
    deliveryMethod?: string;
    pickupTime?: string | null;
    deliveryAddress: string;
    note: string | null;
    totalAmount: number;
    status: OrderStatus;
    createdAt: Date;
    items: Array<{
      quantity: number;
      unitPrice: number;
      variantName: string;
      note: string | null;
      menuItem: {
        name: string;
      };
      toppings: Array<{
        name: string;
        price: number;
        quantity: number;
        lineTotal: number;
      }>;
    }>;
  };
  title?: string;
  customer?: {
    name: string | null;
    email: string | null;
  };
  actionSlot?: React.ReactNode;
  className?: string;
};

export function OrderSummaryCard({ order, title, customer, actionSlot, className }: Props) {
  const totalItemQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  // Xác định phương thức nhận hàng
  const isPickup =
    order.deliveryMethod === "CUSTOMER_PICKUP" ||
    order.deliveryAddress.includes("Nhận tại quán");
  const isCustomerBook =
    order.deliveryMethod === "CUSTOMER_BOOK_APP" ||
    order.deliveryAddress.includes("Khách tự đặt app");

  return (
    <article className={cn("surface p-6", className)}>
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-bold">{title ?? `Đơn #${order.orderCode}`}</h2>
            <StatusBadge status={order.status} />

            {/* Huy hiệu phương thức nhận hàng */}
            {isPickup ? (
              <span className="theme-banner-success inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Store className="h-3.5 w-3.5" />
                Tự đến lấy tại quán
              </span>
            ) : isCustomerBook ? (
              <span className="theme-banner-violet inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Car className="h-3.5 w-3.5" />
                Khách tự book app (Grab/Be/Xanh)
              </span>
            ) : (
              <span className="theme-banner-info inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
                <Bike className="h-3.5 w-3.5" />
                Nhờ tiệm đặt xe giùm
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Người nhận hàng</p>
              <p className="mt-1 text-lg font-bold">{order.customerName}</p>
              <p className="text-sm font-semibold text-amber-500">{order.phoneNumber}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Thời gian tạo đơn</p>
              <p className="mt-1 text-base font-bold">{formatDateTime(order.createdAt)}</p>
            </div>
          </div>

          {customer ? (
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Tài khoản đặt món</p>
              <p className="mt-1 font-bold">{customer.name ?? "Khách Google"}</p>
              <p className="text-sm opacity-75">{customer.email}</p>
            </div>
          ) : null}

          <div>
            <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Hình thức &amp; Địa chỉ nhận</p>
            <div className="surface-stat-box mt-1.5 rounded-2xl p-4 text-sm leading-relaxed">
              <p className="font-bold text-base">{order.deliveryAddress}</p>
              {order.pickupTime && (
                <p className="mt-1.5 text-xs text-amber-500 font-bold">
                  ⏰ Giờ dự kiến khách lấy: {order.pickupTime}
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Danh sách món</p>
              <span className="surface-stat-box rounded-full px-3 py-1 text-xs font-bold">
                Tổng số món: {totalItemQuantity}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {order.items.map((item, index) => (
                <div key={`${order.id}-${index}`} className="surface-stat-box rounded-2xl px-4 py-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">
                      {item.menuItem.name} • {getMenuVariantDisplayName(item.variantName)} x {item.quantity}
                    </span>
                    <span className="font-black text-amber-500">{formatCurrency(item.quantity * item.unitPrice)}</span>
                  </div>
                  {item.toppings.length > 0 ? (
                    <p className="mt-1 text-xs opacity-75">
                      Topping: {item.toppings.map((topping) => `${topping.name} x${topping.quantity}`).join(", ")}
                    </p>
                  ) : null}
                  {item.note ? <p className="mt-1 text-xs font-semibold text-amber-500">Lưu ý món: {item.note}</p> : null}
                </div>
              ))}
            </div>
          </div>

          {order.note ? (
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold opacity-75">Ghi chú của khách cho đơn hàng</p>
              <p className="surface-stat-box mt-1 rounded-2xl px-4 py-3 text-sm font-semibold border-amber-500/40 text-amber-500">
                {order.note}
              </p>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-dashed border-stone-200/40 pt-4">
            <span className="font-bold opacity-80">Tổng thanh toán đồ uống</span>
            <span className="text-2xl sm:text-3xl font-black text-orange-500">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>

        {actionSlot ? <div className="w-full shrink-0 xl:max-w-xs">{actionSlot}</div> : null}
      </div>
    </article>
  );
}
