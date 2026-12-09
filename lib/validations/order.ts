import { z } from "zod";

export const DeliveryMethodEnum = z.enum([
  "STORE_BOOK_SHIPPER", // Nhờ tiệm đặt xe giùm (giao tận nhà)
  "CUSTOMER_PICKUP",    // Mình tự đến tiệm lấy
  "CUSTOMER_BOOK_APP",  // Mình tự đặt app grab/be/xanh
]);

export type DeliveryMethod = z.infer<typeof DeliveryMethodEnum>;

export const orderItemToppingSchema = z.object({
  toppingId: z.string().min(1),
  quantity: z.number().int().min(1).max(5),
});

export const MAX_ORDER_ITEM_QUANTITY = 100;

export const orderItemSchema = z.object({
  menuItemId: z.string().min(1),
  variantId: z.string().min(1),
  toppings: z.array(orderItemToppingSchema).max(8),
  note: z.string().trim().max(180).optional().or(z.literal("")),
  quantity: z
    .number()
    .int()
    .min(1, "Số lượng mỗi món tối thiểu là 1.")
    .max(MAX_ORDER_ITEM_QUANTITY, `Số lượng mỗi món tối đa là ${MAX_ORDER_ITEM_QUANTITY}.`),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Vui lòng nhập tên người nhận hàng.").max(80),
    phoneNumber: z.string().trim().min(8, "Vui lòng nhập số điện thoại hợp lệ.").max(20, "Số điện thoại quá dài."),
    deliveryMethod: DeliveryMethodEnum.default("STORE_BOOK_SHIPPER"),
    pickupTime: z.string().trim().max(80).optional().or(z.literal("")),
    deliveryAddress: z.string().trim().max(255).optional().or(z.literal("")),
    driverAppInfo: z.string().trim().max(120).optional().or(z.literal("")),
    note: z.string().trim().max(300).optional().or(z.literal("")),
    items: z.array(orderItemSchema).min(1, "Cần ít nhất 1 món để đặt hàng."),
  })
  .superRefine((data, ctx) => {
    // Chỉ bắt buộc nhập địa chỉ khi khách nhờ tiệm đặt xe
    if (data.deliveryMethod === "STORE_BOOK_SHIPPER") {
      if (!data.deliveryAddress || data.deliveryAddress.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Vui lòng nhập địa chỉ nhận hàng chi tiết khi nhờ tiệm đặt xe.",
          path: ["deliveryAddress"],
        });
      }
    }
  });

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["NEW", "PREPARING", "COMPLETED", "CANCELLED"]),
});
