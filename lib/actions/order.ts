"use server";

import { auth } from "@/auth";
import { sendNewOrderAdminPush } from "@/lib/push-notifications";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validations/order";
import { sendNewOrderZaloNotification } from "@/lib/zalo-notifications";

type CreateOrderInput = {
  customerName: string;
  phoneNumber: string;
  deliveryMethod?: "STORE_BOOK_SHIPPER" | "CUSTOMER_PICKUP" | "CUSTOMER_BOOK_APP";
  pickupTime?: string;
  driverAppInfo?: string;
  deliveryAddress?: string;
  note?: string;
  items: Array<{
    menuItemId: string;
    variantId: string;
    toppings: Array<{
      toppingId: string;
      quantity: number;
    }>;
    note?: string;
    quantity: number;
  }>;
};

export async function createOrderAction(input: CreateOrderInput) {
  const session = await auth();
  const parsed = createOrderSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu đặt hàng không hợp lệ.",
    };
  }

  const customerName = parsed.data.customerName.trim();
  const phoneNumber = parsed.data.phoneNumber.trim();
  const deliveryMethod = parsed.data.deliveryMethod;
  const pickupTime = parsed.data.pickupTime?.trim() || null;
  const driverAppInfo = parsed.data.driverAppInfo?.trim() || null;
  
  let deliveryAddress = (parsed.data.deliveryAddress || "").trim();
  if (deliveryMethod === "CUSTOMER_PICKUP") {
    deliveryAddress = `Nhận tại quán: 36 ngõ 120 Trần Cung${pickupTime ? ` (${pickupTime})` : ""}`;
  } else if (deliveryMethod === "CUSTOMER_BOOK_APP") {
    deliveryAddress = `Khách tự đặt app xe (Grab/Be/Xanh) đến lấy${driverAppInfo ? ` [Thông tin xe: ${driverAppInfo}]` : ""}`;
  } else if (!deliveryAddress) {
    deliveryAddress = "Chưa cập nhật";
  }

  const note = parsed.data.note?.trim() || null;

  const uniqueVariantIds = Array.from(new Set(parsed.data.items.map((item) => item.variantId)));
  const uniqueToppingIds = Array.from(new Set(parsed.data.items.flatMap((item) => item.toppings.map((topping) => topping.toppingId))));

  try {
    const [variants, toppings] = await Promise.all([
      prisma.menuItemVariant.findMany({
        where: {
          id: { in: uniqueVariantIds },
          menuItem: {
            isAvailable: true,
          },
        },
        select: {
          id: true,
          name: true,
          sizeMl: true,
          price: true,
          menuItemId: true,
          menuItem: {
            select: {
              name: true,
            },
          },
        },
      }),
      prisma.topping.findMany({
        where: {
          id: { in: uniqueToppingIds },
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          price: true,
        },
      }),
    ]);

    if (variants.length !== uniqueVariantIds.length) {
      return { ok: false, error: "Một số size món không còn khả dụng. Vui lòng tải lại menu." };
    }

    if (toppings.length !== uniqueToppingIds.length) {
      return { ok: false, error: "Một số topping không còn khả dụng. Vui lòng tải lại menu." };
    }

    const variantMap = new Map(variants.map((variant) => [variant.id, variant]));
    const toppingMap = new Map(toppings.map((topping) => [topping.id, topping]));

    const orderItems: Array<{
      menuItemId: string;
      menuItemName: string;
      menuItemVariantId: string;
      sizeMl: number;
      quantity: number;
      variantName: string;
      unitPrice: number;
      note: string | null;
      toppings: Array<{
        toppingId: string;
        name: string;
        price: number;
        quantity: number;
        lineTotal: number;
      }>;
    }> = [];

    for (const item of parsed.data.items) {
      const variant = variantMap.get(item.variantId);

      if (!variant || variant.menuItemId !== item.menuItemId) {
        return { ok: false, error: "Size không khớp với món đã chọn." };
      }

      const selectedToppings = [];

      for (const selectedTopping of item.toppings) {
        const topping = toppingMap.get(selectedTopping.toppingId);

        if (!topping) {
          return { ok: false, error: "Topping không tồn tại hoặc đã bị tắt." };
        }

        selectedToppings.push({
          toppingId: topping.id,
          name: topping.name,
          price: topping.price,
          quantity: selectedTopping.quantity,
          lineTotal: topping.price * selectedTopping.quantity,
        });
      }

      const unitPrice = variant.price + selectedToppings.reduce((sum, topping) => sum + topping.lineTotal, 0);

      orderItems.push({
        menuItemId: item.menuItemId,
        menuItemName: variant.menuItem.name,
        menuItemVariantId: item.variantId,
        sizeMl: variant.sizeMl,
        quantity: item.quantity,
        variantName: variant.name,
        unitPrice,
        note: item.note?.trim() || null,
        toppings: selectedToppings,
      });
    }

    const totalAmount = orderItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

    let resolvedUserId: string | null = null;

    if (session?.user?.id) {
      const existingById = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true },
      });
      resolvedUserId = existingById?.id ?? null;
    }

    if (!resolvedUserId && session?.user?.email) {
      const existingByEmail = await prisma.user.findUnique({
        where: { email: session.user.email.trim().toLowerCase() },
        select: { id: true },
      });
      resolvedUserId = existingByEmail?.id ?? null;
    }

    const orderUserId =
      resolvedUserId ??
      (
        await prisma.user.create({
          data: {
            name: customerName || "Khách vãng lai",
            role: "CUSTOMER",
          },
          select: {
            id: true,
          },
        })
      ).id;

    const order = await prisma.order.create({
      data: {
        userId: orderUserId,
        customerName,
        phoneNumber,
        deliveryMethod,
        pickupTime,
        deliveryAddress,
        note,
        totalAmount,
        items: {
          create: orderItems.map((item) => ({
            menuItemId: item.menuItemId,
            menuItemVariantId: item.menuItemVariantId,
            quantity: item.quantity,
            variantName: item.variantName,
            unitPrice: item.unitPrice,
            note: item.note,
            toppings: {
              create: item.toppings.map((topping) => ({
                toppingId: topping.toppingId,
                name: topping.name,
                price: topping.price,
                quantity: topping.quantity,
                lineTotal: topping.lineTotal,
              })),
            },
          })),
        },
      },
      select: {
        id: true,
        orderCode: true,
        customerName: true,
        totalAmount: true,
        createdAt: true,
      },
    });

    await Promise.allSettled([
      sendNewOrderAdminPush({
        orderId: order.id,
        orderCode: order.orderCode,
        customerName: order.customerName,
        totalAmount: order.totalAmount,
        createdAt: order.createdAt,
      }).catch((error) => {
        console.error("Failed to send admin push notification for new order", error);
      }),
      sendNewOrderZaloNotification({
        orderId: order.id,
        orderCode: order.orderCode,
        customerName,
        phoneNumber,
        deliveryMethod,
        pickupTime,
        deliveryAddress,
        note,
        totalAmount: order.totalAmount,
        createdAt: order.createdAt,
        items: orderItems.map((item) => ({
          menuItemName: item.menuItemName,
          variantName: item.variantName,
          sizeMl: item.sizeMl,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          note: item.note,
          toppings: item.toppings.map((topping) => ({
            name: topping.name,
            quantity: topping.quantity,
            lineTotal: topping.lineTotal,
          })),
        })),
      }).catch((error) => {
        console.error("Failed to send Zalo group notification for new order", error);
      }),
    ]);

    return {
      ok: true,
      orderId: order.id,
      orderCode: order.orderCode,
      totalAmount: order.totalAmount,
    };
  } catch (error) {
    console.error("Failed to create order", error);
    return {
      ok: false,
      error: "Hệ thống đang bận kết nối cơ sở dữ liệu, vui lòng bấm đặt lại sau vài giây.",
    };
  }
}
