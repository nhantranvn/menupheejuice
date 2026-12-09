export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import { auth } from "@/auth";
import { AdminOrderNotifications } from "@/components/admin/admin-order-notifications";
import { OrderCard } from "@/components/admin/order-card";
import { prisma } from "@/lib/prisma";
import { isZaloOrderNotificationConfigured } from "@/lib/zalo-notifications";

function DatabaseUnavailableState() {
  return (
    <section className="surface p-8">
      <p className="text-sm uppercase tracking-[0.2em] text-orange-600">Khu quản trị</p>
      <h1 className="mt-3 text-3xl font-bold">Đã đăng nhập, nhưng database local chưa sẵn sàng.</h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Khu đơn hàng cần PostgreSQL local để tải dữ liệu. Khi DB chạy lại, trang này sẽ hiện danh sách đơn bình thường.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/login" className="button-secondary">
          Quay lại đăng nhập
        </Link>
        <Link href="/menu" className="button-primary">
          Mở thực đơn
        </Link>
      </div>
    </section>
  );
}

const orderSectionConfig: Array<{
  status: OrderStatus;
  title: string;
  description: string;
  countLabel: string;
  sectionClassName: string;
  badgeTone: string;
}> = [
  {
    status: "NEW",
    title: "Đơn mới cần xử lý",
    description: "Ưu tiên xác nhận và chuyển quán sang pha chế ngay khi đơn vừa vào.",
    countLabel: "đơn mới",
    sectionClassName: "admin-section-new",
    badgeTone: "text-blue-500",
  },
  {
    status: "PREPARING",
    title: "Đơn đang chuẩn bị",
    description: "Theo dõi các đơn đang làm để tránh sót món hoặc chậm tiến độ.",
    countLabel: "đơn đang làm",
    sectionClassName: "admin-section-prep",
    badgeTone: "text-amber-500",
  },
  {
    status: "COMPLETED",
    title: "Đơn đã hoàn tất",
    description: "Lưu lại các đơn đã xong để đối chiếu thanh toán và kiểm tra lịch sử phục vụ.",
    countLabel: "đơn hoàn tất",
    sectionClassName: "admin-section-done",
    badgeTone: "text-emerald-500",
  },
  {
    status: "CANCELLED",
    title: "Đơn đã hủy",
    description: "Tách riêng các đơn không còn hiệu lực để tránh nhầm với đơn đang xử lý.",
    countLabel: "đơn đã hủy",
    sectionClassName: "admin-section-cancel",
    badgeTone: "text-rose-500",
  },
];

export default async function AdminOrdersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/menu");
  }

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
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

    const latestOrder = orders[0]
      ? {
          id: orders[0].id,
          orderCode: orders[0].orderCode,
          customerName: orders[0].customerName,
          totalAmount: orders[0].totalAmount,
          createdAt: orders[0].createdAt.toISOString(),
        }
      : null;

    const statusCounts = {
      NEW: orders.filter((order) => order.status === "NEW").length,
      PREPARING: orders.filter((order) => order.status === "PREPARING").length,
      COMPLETED: orders.filter((order) => order.status === "COMPLETED").length,
      CANCELLED: orders.filter((order) => order.status === "CANCELLED").length,
    };

    const highlightedStats = [
      { label: "Đơn mới", value: statusCounts.NEW, tone: "text-blue-500" },
      { label: "Đang chuẩn bị", value: statusCounts.PREPARING, tone: "text-amber-500" },
      { label: "Hoàn tất", value: statusCounts.COMPLETED, tone: "text-emerald-500" },
      { label: "Đã hủy", value: statusCounts.CANCELLED, tone: "text-rose-500" },
    ];

    return (
      <div className="space-y-6 py-4">
        <section className="surface p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-orange-600 font-bold">Khu quản trị đơn hàng</p>
              <h1 className="mt-3 text-4xl font-bold">Điều phối đơn hàng theo trạng thái</h1>
              <p className="mt-3 max-w-3xl opacity-80">
                Tách rõ đơn mới, đơn đang chuẩn bị, đơn đã hoàn tất và đơn đã hủy để admin nhìn vào là biết cần xử lý phần nào trước.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/admin/menu-items" className="button-secondary">
                Cập nhật ảnh món
              </Link>
              <div className="surface-stat-box rounded-3xl px-5 py-3">
                <p className="text-xs opacity-75 font-medium uppercase tracking-wider">Tổng số đơn</p>
                <p className="mt-0.5 text-2xl font-black text-amber-500">{orders.length}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {highlightedStats.map((stat) => (
              <div key={stat.label} className="surface-stat-box rounded-2xl px-5 py-4">
                <p className="text-sm opacity-75 font-medium">{stat.label}</p>
                <p className={`mt-2 text-3xl font-black ${stat.tone}`}>{stat.value}</p>
              </div>
            ))}
          </div>
        </section>

        <AdminOrderNotifications
          initialLatestOrder={latestOrder}
          initialNewOrderCount={statusCounts.NEW}
          isZaloConfigured={isZaloOrderNotificationConfigured()}
        />

        {orders.length === 0 ? (
          <section className="surface p-8 text-center">
            <p className="text-lg font-semibold">Chưa có đơn hàng nào.</p>
            <p className="mt-2 opacity-75">Khi khách đặt món, danh sách đơn sẽ xuất hiện tại đây.</p>
          </section>
        ) : (
          <div className="space-y-6">
            {orderSectionConfig.map((section) => {
              const sectionOrders = orders.filter((order) => order.status === section.status);

              if (sectionOrders.length === 0) {
                return null;
              }

              return (
                <section key={section.status} className={`rounded-[2rem] border p-5 sm:p-6 shadow-md ${section.sectionClassName}`}>
                  <div className="flex flex-col gap-3 border-b border-stone-200/40 pb-5 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <h2 className="text-2xl font-bold">{section.title}</h2>
                      <p className="mt-2 max-w-3xl text-sm leading-6 opacity-80">{section.description}</p>
                    </div>
                    <div className="surface-stat-box rounded-2xl px-4 py-3 text-sm shadow-sm">
                      <span className={`font-black ${section.badgeTone}`}>{sectionOrders.length}</span> {section.countLabel}
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    {sectionOrders.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error("AdminOrdersPage runtime error", error);
    return <DatabaseUnavailableState />;
  }
}
