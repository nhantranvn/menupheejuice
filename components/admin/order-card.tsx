import type { OrderStatus } from "@prisma/client";
import { OrderPrintButton } from "@/components/admin/order-print-button";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderSummaryCard } from "@/components/orders/order-summary-card";

type Props = {
  order: {
    id: string;
    orderCode: number;
    customerName: string;
    phoneNumber: string;
    deliveryAddress: string;
    note: string | null;
    totalAmount: number;
    status: OrderStatus;
    createdAt: Date;
    user: {
      name: string | null;
      email: string | null;
    };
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
};

export function OrderCard({ order }: Props) {
  const statusCardClasses =
    order.status === "NEW"
      ? "border border-blue-200 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.28)]"
      : order.status === "PREPARING"
        ? "border border-amber-200 shadow-[0_18px_40px_-28px_rgba(217,119,6,0.24)]"
        : order.status === "COMPLETED"
          ? "border border-emerald-200"
          : "border border-rose-200";

  return (
    <OrderSummaryCard
      order={order}
      title={`Đơn #${order.orderCode}`}
      customer={order.user}
      className={statusCardClasses}
      actionSlot={
        <>
          <p className="mb-3 text-sm font-medium text-stone-600">Cập nhật trạng thái</p>
          <OrderStatusForm orderId={order.id} currentStatus={order.status} />
          <div className="mt-5 border-t border-stone-200 pt-5">
            <p className="mb-3 text-sm font-medium text-stone-600">In đơn hàng</p>
            <OrderPrintButton orderId={order.id} />
          </div>
        </>
      }
    />
  );
}
