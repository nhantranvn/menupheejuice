"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, Car, Clock, MapPin, Minus, Plus, Store, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { createOrderAction } from "@/lib/actions/order";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { resolveMenuItemImageUrl } from "@/lib/menu-item-images";
import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";
import { formatCurrency } from "@/lib/utils";
import { MAX_ORDER_ITEM_QUANTITY, type DeliveryMethod } from "@/lib/validations/order";

const PICKUP_TIME_OPTIONS = [
  "Càng sớm càng tốt (khoảng 15-20 phút)",
  "Khoảng 30 phút nữa",
  "Khoảng 45 phút nữa",
  "Khoảng 1 tiếng nữa",
];

export function CartPage() {
  const router = useRouter();
  const { items, totalAmount, updateQuantity, updateItemNote, removeItem, clearCart } = useCart();
  const { activeTheme } = useTheme();
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("STORE_BOOK_SHIPPER");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [pickupTime, setPickupTime] = useState(PICKUP_TIME_OPTIONS[0]);
  const [driverAppInfo, setDriverAppInfo] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isEmpty = items.length === 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="surface p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-orange-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400">
              Giỏ hàng
            </p>
            <h1 className="mt-2 text-3xl font-bold">Tóm tắt đơn hàng</h1>
          </div>
          <div className="flex items-center gap-2.5">
            {!isEmpty ? (
              <button
                type="button"
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeTheme === "tet"
                    ? "border border-rose-500/40 bg-[#2b050b] text-rose-300 hover:bg-[#3d0810]"
                    : activeTheme === "christmas"
                      ? "border border-red-500/30 bg-[#0f2b1d] text-red-200 hover:bg-[#163d2a]"
                      : "button-secondary px-3.5 py-1.5 text-xs"
                }`}
                onClick={clearCart}
              >
                Xóa tất cả
              </button>
            ) : null}
            <Link
              href="/menu"
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTheme === "tet"
                  ? "border border-amber-400/60 bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm hover:brightness-110"
                  : activeTheme === "christmas"
                    ? "border border-amber-400/40 bg-emerald-800 text-white hover:bg-emerald-700"
                    : "text-sm font-semibold text-blue-600 hover:text-blue-700"
              }`}
            >
              + Thêm món
            </Link>
          </div>
        </div>

        {isEmpty ? (
          <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center [html[data-theme='christmas']_&]:bg-[#0c261a] [html[data-theme='christmas']_&]:border-amber-400/30 [html[data-theme='tet']_&]:bg-[#1f0408] [html[data-theme='tet']_&]:border-amber-400/30">
            <p className="text-lg font-semibold">Giỏ hàng đang trống</p>
            <p className="mt-2 text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">Thêm món ở trang thực đơn để bắt đầu tạo đơn.</p>
            <Link href="/menu" className="button-primary mt-5">
              Xem thực đơn
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {items.map((item) => {
              const resolvedImageUrl = resolveMenuItemImageUrl(item.imageUrl);

              return (
                <div
                  key={item.cartItemId}
                  className="rounded-[2rem] border border-stone-200 bg-white p-4 shadow-[0_18px_40px_-28px_rgba(28,25,23,0.28)] transition [html[data-theme='christmas']_&]:bg-[#0f2b1d] [html[data-theme='christmas']_&]:border-amber-400/20 [html[data-theme='tet']_&]:bg-[#26050b] [html[data-theme='tet']_&]:border-amber-400/30 sm:p-5"
                >
                  <div className="flex gap-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1.5rem] bg-stone-100 [html[data-theme='christmas']_&]:bg-stone-900 [html[data-theme='tet']_&]:bg-stone-900 sm:h-28 sm:w-28">
                      {resolvedImageUrl ? (
                        <img src={resolvedImageUrl} alt={item.name} className="h-full w-full object-cover object-center" />
                      ) : (
                        <div className="px-3 text-center text-sm font-medium text-stone-500">{item.name}</div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-xl font-semibold leading-tight text-stone-950 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-amber-100 sm:text-2xl">
                            {item.name}
                          </p>
                          <p className="mt-1 text-sm text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-amber-200/70">
                            {getMenuVariantDisplayName(item.variantName, item.sizeMl)} • {formatCurrency(item.basePrice)}
                          </p>
                          {item.toppings.length > 0 ? (
                            <p className="mt-2 text-sm leading-6 text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-amber-200/70">
                              Topping: {item.toppings.map((topping) => `${topping.name} x${topping.quantity} (+${formatCurrency(topping.lineTotal)})`).join(", ")}
                            </p>
                          ) : (
                            <p className="mt-2 text-sm text-stone-400">Không thêm topping</p>
                          )}
                          {item.note ? <p className="mt-2 text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='tet']_&]:text-amber-200">Lưu ý: {item.note}</p> : null}
                          <Link href="/menu" className="mt-3 inline-flex text-sm font-semibold text-blue-600 transition hover:text-blue-700 [html[data-theme='christmas']_&]:text-amber-300 [html[data-theme='tet']_&]:text-amber-300">
                            Chỉnh sửa
                          </Link>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-lg font-semibold text-stone-950 [html[data-theme='christmas']_&]:text-amber-300 [html[data-theme='tet']_&]:text-amber-300 sm:text-xl">
                            {formatCurrency(item.totalPrice * item.quantity)}
                          </p>
                          <span className="mt-3 inline-flex h-12 min-w-12 items-center justify-center rounded-full border-2 border-emerald-500 bg-white px-3 text-lg font-semibold text-emerald-700 [html[data-theme='christmas']_&]:border-amber-400 [html[data-theme='christmas']_&]:bg-[#133827] [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='tet']_&]:border-amber-400 [html[data-theme='tet']_&]:bg-[#380710] [html[data-theme='tet']_&]:text-amber-200">
                            {item.quantity}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
                        <div>
                          <label htmlFor={`note-${item.cartItemId}`} className="text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
                            Lưu ý cho quán ở món này
                          </label>
                          <input
                            id={`note-${item.cartItemId}`}
                            className="input-field mt-1 text-sm"
                            placeholder="Ví dụ: Ít đường, bỏ đá riêng, không thạch..."
                            value={item.note ?? ""}
                            onChange={(event) => updateItemNote(item.cartItemId, event.target.value)}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end pt-1">
                          <div className={`flex items-center gap-2 rounded-full border p-1.5 transition ${
                            activeTheme === "tet"
                              ? "border-amber-400/40 bg-[#1e0307]"
                              : activeTheme === "christmas"
                                ? "border-amber-400/30 bg-[#0c2419]"
                                : "border-stone-200 bg-stone-50"
                          }`}>
                            <button
                              type="button"
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
                                activeTheme === "tet"
                                  ? "bg-[#360810] text-amber-200 border border-amber-400/30 hover:bg-[#480a15]"
                                  : activeTheme === "christmas"
                                    ? "bg-[#17422d] text-white hover:bg-[#205439]"
                                    : "bg-white text-stone-700 shadow-sm hover:bg-stone-100"
                              }`}
                              onClick={() => updateQuantity(item.cartItemId, Math.max(1, item.quantity - 1))}
                              title="Giảm 1 ly"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className={`w-8 text-center font-bold text-base ${
                              activeTheme === "tet"
                                ? "text-amber-300"
                                : activeTheme === "christmas"
                                  ? "text-amber-200"
                                  : "text-stone-900"
                            }`}>
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= MAX_ORDER_ITEM_QUANTITY}
                              className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 ${
                                activeTheme === "tet"
                                  ? "bg-gradient-to-r from-red-600 to-rose-600 text-white border border-amber-300 hover:brightness-110 shadow-sm"
                                  : activeTheme === "christmas"
                                    ? "bg-gradient-to-r from-red-600 to-emerald-700 text-white hover:brightness-110"
                                    : "bg-emerald-500 text-white shadow-sm hover:bg-emerald-600"
                              }`}
                              onClick={() => updateQuantity(item.cartItemId, Math.min(MAX_ORDER_ITEM_QUANTITY, item.quantity + 1))}
                              title="Thêm 1 ly"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95 ${
                              activeTheme === "tet"
                                ? "border-rose-500/40 bg-rose-950/40 text-rose-300 hover:bg-rose-900/60"
                                : activeTheme === "christmas"
                                  ? "border-red-400/40 bg-red-950/40 text-red-300 hover:bg-red-900/60"
                                  : "border-red-200 text-red-600 hover:bg-red-50"
                            }`}
                            onClick={() => removeItem(item.cartItemId)}
                            title="Xóa món khỏi giỏ hàng"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cột thông tin nhận hàng & thanh toán */}
      <aside className="surface p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Thông tin đặt món</h2>
        <p className="mt-2 text-sm leading-6 text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
          Khách có thể đặt trực tiếp không cần đăng nhập. Quán sẽ liên hệ theo số điện thoại bạn nhập bên dưới.
        </p>

        {/* Tổng quan giá */}
        <div className="mt-5 rounded-3xl bg-stone-50 p-5 [html[data-theme='christmas']_&]:bg-[#0c2419] [html[data-theme='tet']_&]:bg-[#1e0307]">
          <div className="flex items-center justify-between text-sm text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
            <span>Tổng số lượng món</span>
            <span className="font-semibold text-stone-900 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-white">
              {items.reduce((sum, item) => sum + item.quantity, 0)} ly
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-dashed border-stone-200 pt-3 [html[data-theme='christmas']_&]:border-amber-400/20 [html[data-theme='tet']_&]:border-amber-400/20">
            <span className="font-medium text-stone-600 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
              Tổng tiền đồ uống
            </span>
            <span className="text-2xl font-bold text-orange-600 [html[data-theme='christmas']_&]:text-amber-300 [html[data-theme='tet']_&]:text-amber-300">
              {formatCurrency(totalAmount)}
            </span>
          </div>
        </div>

        {/* NHÓM TÙY CHỌN PHƯƠNG THỨC NHẬN HÀNG */}
        <div className="mt-6">
          <label className="block text-sm font-bold text-stone-800 [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='tet']_&]:text-amber-200">
            Phương thức nhận đồ uống <span className="text-red-500">*</span>
          </label>
          <p className="mt-1 text-xs text-stone-500 [html[data-theme='christmas']_&]:text-stone-400 [html[data-theme='tet']_&]:text-stone-400">
            Chọn cách nhận hàng phù hợp nhất với bạn:
          </p>

          <div className="mt-3 space-y-2.5">
            {/* Lựa chọn 1: Nhờ tiệm đặt xe giùm */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition ${
                deliveryMethod === "STORE_BOOK_SHIPPER"
                  ? "border-orange-500 bg-orange-50/60 ring-2 ring-orange-500/20 [html[data-theme='christmas']_&]:border-amber-400 [html[data-theme='christmas']_&]:bg-[#133827] [html[data-theme='tet']_&]:border-amber-400 [html[data-theme='tet']_&]:bg-[#360810]"
                  : "border-stone-200 bg-white hover:border-stone-300 [html[data-theme='christmas']_&]:bg-[#0c2419] [html[data-theme='christmas']_&]:border-stone-700 [html[data-theme='tet']_&]:bg-[#1e0307] [html[data-theme='tet']_&]:border-stone-700"
              }`}
            >
              <input
                type="radio"
                name="deliveryMethod"
                value="STORE_BOOK_SHIPPER"
                checked={deliveryMethod === "STORE_BOOK_SHIPPER"}
                onChange={() => setDeliveryMethod("STORE_BOOK_SHIPPER")}
                className="mt-1 h-4 w-4 text-orange-600 focus:ring-orange-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Bike className="h-4 w-4 text-orange-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400" />
                  <span className="font-bold text-sm text-stone-900 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-white">
                    Nhờ tiệm đặt xe giùm
                  </span>
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-800 [html[data-theme='christmas']_&]:bg-amber-950 [html[data-theme='christmas']_&]:text-amber-300 [html[data-theme='tet']_&]:bg-amber-950 [html[data-theme='tet']_&]:text-amber-300">
                    Phổ biến
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
                  Giao tận nhà. Quán sẽ tra phí ship qua app và báo bạn trước khi book xe.
                </p>
              </div>
            </label>

            {/* Lựa chọn 2: Tự đến tiệm lấy */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition ${
                deliveryMethod === "CUSTOMER_PICKUP"
                  ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20 [html[data-theme='christmas']_&]:border-amber-400 [html[data-theme='christmas']_&]:bg-[#133827] [html[data-theme='tet']_&]:border-amber-400 [html[data-theme='tet']_&]:bg-[#360810]"
                  : "border-stone-200 bg-white hover:border-stone-300 [html[data-theme='christmas']_&]:bg-[#0c2419] [html[data-theme='christmas']_&]:border-stone-700 [html[data-theme='tet']_&]:bg-[#1e0307] [html[data-theme='tet']_&]:border-stone-700"
              }`}
            >
              <input
                type="radio"
                name="deliveryMethod"
                value="CUSTOMER_PICKUP"
                checked={deliveryMethod === "CUSTOMER_PICKUP"}
                onChange={() => setDeliveryMethod("CUSTOMER_PICKUP")}
                className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-emerald-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400" />
                  <span className="font-bold text-sm text-stone-900 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-white">
                    Mình tự đến tiệm lấy
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 [html[data-theme='christmas']_&]:bg-emerald-950 [html[data-theme='christmas']_&]:text-emerald-300 [html[data-theme='tet']_&]:bg-emerald-950 [html[data-theme='tet']_&]:text-emerald-300">
                    0đ phí ship
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
                  Quán pha sẵn để bạn ghé lấy ngay tại quầy, không mất thời gian đợi lâu.
                </p>
              </div>
            </label>

            {/* Lựa chọn 3: Tự đặt app Grab / Be / Xanh SM */}
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition ${
                deliveryMethod === "CUSTOMER_BOOK_APP"
                  ? "border-violet-500 bg-violet-50/60 ring-2 ring-violet-500/20 [html[data-theme='christmas']_&]:border-amber-400 [html[data-theme='christmas']_&]:bg-[#133827] [html[data-theme='tet']_&]:border-amber-400 [html[data-theme='tet']_&]:bg-[#360810]"
                  : "border-stone-200 bg-white hover:border-stone-300 [html[data-theme='christmas']_&]:bg-[#0c2419] [html[data-theme='christmas']_&]:border-stone-700 [html[data-theme='tet']_&]:bg-[#1e0307] [html[data-theme='tet']_&]:border-stone-700"
              }`}
            >
              <input
                type="radio"
                name="deliveryMethod"
                value="CUSTOMER_BOOK_APP"
                checked={deliveryMethod === "CUSTOMER_BOOK_APP"}
                onChange={() => setDeliveryMethod("CUSTOMER_BOOK_APP")}
                className="mt-1 h-4 w-4 text-violet-600 focus:ring-violet-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-violet-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400" />
                  <span className="font-bold text-sm text-stone-900 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-white">
                    Mình tự đặt app Grab / Be / Xanh
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-500 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
                  Bạn tự book tài xế đến lấy. Nhớ dặn tài xế đọc đúng Tên &amp; Số điện thoại của bạn.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* THÔNG TIN NGƯỜI ĐẶT */}
        <label htmlFor="customerName" className="mt-5 block text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
          Tên người nhận <span className="text-red-500">*</span>
        </label>
        <input
          id="customerName"
          className="input-field mt-1.5"
          placeholder="Ví dụ: Anh Quân / Chị Linh"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
        />

        <label htmlFor="phoneNumber" className="mt-4 block text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
          Số điện thoại nhận hàng <span className="text-red-500">*</span>
        </label>
        <input
          id="phoneNumber"
          className="input-field mt-1.5"
          placeholder="Ví dụ: 0984339499"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
        />

        {/* FORM ĐỘNG THEO TỪNG PHƯƠNG THỨC */}
        {deliveryMethod === "STORE_BOOK_SHIPPER" && (
          <div className="mt-4 space-y-2">
            <label htmlFor="deliveryAddress" className="block text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
              Địa chỉ nhận hàng chi tiết <span className="text-red-500">*</span>
            </label>
            <textarea
              id="deliveryAddress"
              rows={3}
              className="input-field resize-none"
              placeholder="Ví dụ: Số 12 ngõ 34 Hoàng Quốc Việt, Cầu Giấy, Hà Nội (Ghi rõ số phòng / tòa nhà nếu có)"
              value={deliveryAddress}
              onChange={(event) => setDeliveryAddress(event.target.value)}
            />
            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 border border-amber-200/80 [html[data-theme='christmas']_&]:bg-[#112d1f] [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='christmas']_&]:border-amber-400/30 [html[data-theme='tet']_&]:bg-[#29050c] [html[data-theme='tet']_&]:text-amber-200 [html[data-theme='tet']_&]:border-amber-400/30">
              🛵 <b>Lưu ý:</b> Quán hỗ trợ <b>Freeship 1km quanh cửa hàng</b>! Với khoảng cách xa hơn, quán sẽ tra cước xe máy qua app (AhaMove / Grab / Be) và liên hệ báo phí ship với bạn trước khi gọi xe. Phí ship thanh toán trực tiếp cho shipper khi nhận.
            </p>
          </div>
        )}

        {deliveryMethod === "CUSTOMER_PICKUP" && (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950 [html[data-theme='christmas']_&]:bg-[#0d2a1d] [html[data-theme='christmas']_&]:text-emerald-200 [html[data-theme='christmas']_&]:border-emerald-500/40 [html[data-theme='tet']_&]:bg-[#24050b] [html[data-theme='tet']_&]:text-amber-200 [html[data-theme='tet']_&]:border-amber-400/40">
              <div className="flex items-center gap-1.5 font-bold text-sm text-emerald-800 [html[data-theme='christmas']_&]:text-emerald-300 [html[data-theme='tet']_&]:text-amber-300">
                <MapPin className="h-4 w-4" />
                <span>Địa chỉ quán nhận đồ uống:</span>
              </div>
              <p className="mt-1 font-semibold text-stone-900 [html[data-theme='christmas']_&]:text-white [html[data-theme='tet']_&]:text-white">
                Phee Juice - 36 ngõ 120 Trần Cung, Cầu Giấy, Hà Nội
              </p>
              <p className="mt-1 text-stone-600 [html[data-theme='christmas']_&]:text-stone-300 [html[data-theme='tet']_&]:text-stone-300">
                Hotline hỗ trợ &amp; chỉ đường: <b>0984.339.499</b>
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
                <Clock className="h-3.5 w-3.5 text-orange-600 [html[data-theme='christmas']_&]:text-amber-400 [html[data-theme='tet']_&]:text-amber-400" />
                <span>Thời gian dự kiến bạn ghé lấy:</span>
              </label>
              <select
                className="input-field mt-1.5 text-sm"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              >
                {PICKUP_TIME_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="text-stone-900">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {deliveryMethod === "CUSTOMER_BOOK_APP" && (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 text-xs leading-relaxed text-violet-950 [html[data-theme='christmas']_&]:bg-[#0d2a1d] [html[data-theme='christmas']_&]:text-amber-200 [html[data-theme='christmas']_&]:border-amber-400/40 [html[data-theme='tet']_&]:bg-[#24050b] [html[data-theme='tet']_&]:text-amber-200 [html[data-theme='tet']_&]:border-amber-400/40">
              <div className="flex items-center gap-1.5 font-bold text-sm text-violet-800 [html[data-theme='christmas']_&]:text-amber-300 [html[data-theme='tet']_&]:text-amber-300">
                <Car className="h-4 w-4" />
                <span>Hướng dẫn tự đặt xe lấy hàng:</span>
              </div>
              <p className="mt-1 text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
                1. Đặt điểm lấy trên app Grab / Be / Xanh SM: <b>Phee Juice - 36 ngõ 120 Trần Cung</b>.<br />
                2. Dặn tài xế khi đến đọc đúng <b>Tên &amp; Số điện thoại</b> của bạn để nhân viên quán giao đúng đồ uống nhé!
              </p>
            </div>

            <div>
              <label htmlFor="driverAppInfo" className="block text-xs font-bold text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
                Thông tin app hoặc Biển số xe của tài xế (Không bắt buộc):
              </label>
              <input
                id="driverAppInfo"
                className="input-field mt-1.5 text-sm"
                placeholder="Ví dụ: BeBike biển số 29X1-5678, hoặc Grab tài xế tên Dũng"
                value={driverAppInfo}
                onChange={(e) => setDriverAppInfo(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* GHI CHÚ CHUNG */}
        <label htmlFor="note" className="mt-4 block text-sm font-medium text-stone-700 [html[data-theme='christmas']_&]:text-stone-200 [html[data-theme='tet']_&]:text-stone-200">
          Ghi chú thêm cho quán (tùy chọn)
        </label>
        <textarea
          id="note"
          rows={3}
          className="input-field mt-1.5 resize-none"
          placeholder="Ví dụ: Ít đá, ít ngọt, cho thêm ống hút..."
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        {error ? <p className="mt-4 rounded-2xl bg-red-50 p-3.5 text-sm font-medium text-red-600 border border-red-200">{error}</p> : null}

        <button
          type="button"
          className="button-primary mt-6 w-full py-4 text-base font-bold shadow-lg"
          disabled={isEmpty || isPending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const result = await createOrderAction({
                customerName,
                phoneNumber,
                deliveryMethod,
                pickupTime: deliveryMethod === "CUSTOMER_PICKUP" ? pickupTime : undefined,
                driverAppInfo: deliveryMethod === "CUSTOMER_BOOK_APP" ? driverAppInfo : undefined,
                deliveryAddress: deliveryMethod === "STORE_BOOK_SHIPPER" ? deliveryAddress : undefined,
                note,
                items: items.map((item) => ({
                  menuItemId: item.menuItemId,
                  variantId: item.variantId,
                  note: item.note,
                  toppings: item.toppings.map((topping) => ({
                    toppingId: topping.id,
                    quantity: topping.quantity,
                  })),
                  quantity: item.quantity,
                })),
              });

              if (!result.ok) {
                setError(result.error ?? "Không thể tạo đơn hàng lúc này. Vui lòng thử lại.");
                return;
              }

              clearCart();
              setCustomerName("");
              setPhoneNumber("");
              setDeliveryAddress("");
              setNote("");
              const params = new URLSearchParams();
              params.set("orderCode", String(result.orderCode));
              params.set("totalAmount", String(result.totalAmount));
              if (result.orderId) {
                params.set("orderId", result.orderId);
              }
              router.push(`/orders/success?${params.toString()}`);
              router.refresh();
            });
          }}
        >
          {isPending ? "Đang tạo đơn hàng..." : "Xác nhận đặt món"}
        </button>
      </aside>
    </div>
  );
}
