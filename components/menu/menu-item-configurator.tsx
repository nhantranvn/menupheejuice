"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingCart, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { MENU_DESCRIPTION_BY_NAME } from "@/lib/menu-descriptions";
import { resolveMenuItemImageUrl } from "@/lib/menu-item-images";
import { getMenuVariantDisplayName } from "@/lib/menu-variant-labels";
import { formatCurrency } from "@/lib/utils";
import { MAX_ORDER_ITEM_QUANTITY } from "@/lib/validations/order";

type Props = {
  item: {
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    isAvailable?: boolean;
    variants: Array<{
      id: string;
      name: string;
      sizeMl: number;
      price: number;
    }>;
  };
  toppings: Array<{
    id: string;
    name: string;
    price: number;
  }>;
  trigger?: React.ReactNode;
  disabled?: boolean;
};

function normalizeNoteForId(note: string) {
  return note.trim().toLowerCase().replace(/\s+/g, " ");
}

function buildCartItemId(menuItemId: string, variantId: string, toppingState: Record<string, number>, note: string) {
  const toppingKey = Object.entries(toppingState)
    .filter(([, quantity]) => quantity > 0)
    .sort(([leftId], [rightId]) => leftId.localeCompare(rightId))
    .map(([toppingId, quantity]) => `${toppingId}:${quantity}`)
    .join("-");
  const noteKey = encodeURIComponent(normalizeNoteForId(note));

  return `${menuItemId}__${variantId}__${toppingKey}__${noteKey}`;
}

export function MenuItemConfigurator({ item, toppings, trigger, disabled = false }: Props) {
  const { addItem } = useCart();
  const { activeTheme } = useTheme();
  const [selectedVariantId, setSelectedVariantId] = useState(item.variants[0]?.id ?? "");
  const [toppingState, setToppingState] = useState<Record<string, number>>({});
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [itemNote, setItemNote] = useState("");
  const [isAdded, setIsAdded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const selectedVariant = useMemo(
    () => item.variants.find((variant) => variant.id === selectedVariantId) ?? item.variants[0],
    [item.variants, selectedVariantId],
  );

  const baseVariant = item.variants.find((variant) => variant.sizeMl === 500) ?? item.variants[0];
  const upsizedVariant = item.variants.find((variant) => variant.sizeMl === 700) ?? item.variants[item.variants.length - 1];
  const displayDescription = MENU_DESCRIPTION_BY_NAME[item.name] ?? item.description ?? "";
  const resolvedImageUrl = useMemo(() => resolveMenuItemImageUrl(item.imageUrl), [item.imageUrl]);
  const baseVariantLabel = getMenuVariantDisplayName(baseVariant?.name, baseVariant?.sizeMl);
  const upsizedVariantLabel = getMenuVariantDisplayName(upsizedVariant?.name, upsizedVariant?.sizeMl);

  const selectedToppings = toppings
    .map((topping) => {
      const quantity = toppingState[topping.id] ?? 0;
      return quantity > 0
        ? {
            ...topping,
            quantity,
            lineTotal: topping.price * quantity,
          }
        : null;
    })
    .filter((topping): topping is NonNullable<typeof topping> => topping !== null);

  const selectedToppingCount = selectedToppings.reduce((sum, topping) => sum + topping.quantity, 0);
  const toppingTotal = selectedToppings.reduce((sum, topping) => sum + topping.lineTotal, 0);
  const unitPrice = (selectedVariant?.price ?? 0) + toppingTotal;
  const totalPrice = unitPrice * selectedQuantity;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function openConfigurator() {
    if (disabled) return;
    setSelectedVariantId(item.variants[0]?.id ?? "");
    setToppingState({});
    setSelectedQuantity(1);
    setItemNote("");
    setIsAdded(false);
    setIsOpen(true);
  }

  function addToCart() {
    if (disabled || !selectedVariant) return;

    const cartItemId = buildCartItemId(item.id, selectedVariant.id, toppingState, itemNote);

    addItem({
      cartItemId,
      menuItemId: item.id,
      variantId: selectedVariant.id,
      name: item.name,
      variantName: selectedVariant.name,
      sizeMl: selectedVariant.sizeMl,
      imageUrl: resolvedImageUrl,
      basePrice: selectedVariant.price,
      totalPrice: unitPrice,
      quantity: selectedQuantity,
      note: itemNote.trim(),
      toppings: selectedToppings.map((t) => ({
        id: t.id,
        name: t.name,
        price: t.price,
        quantity: t.quantity,
        lineTotal: t.lineTotal,
      })),
    });

    setIsAdded(true);
    setTimeout(() => {
      setIsOpen(false);
      setIsAdded(false);
    }, 350);
  }

  // Định nghĩa màu sắc modal theo theme
  const isDarkTheme = activeTheme === "christmas" || activeTheme === "tet";
  let modalBgClass = "bg-white text-stone-950";
  let modalBorderClass = "border-stone-200";
  let modalSectionBoxClass = "border-stone-200 bg-white";
  let addBtnClass = "bg-emerald-500 shadow-emerald-500/30 text-white hover:bg-emerald-600";

  if (activeTheme === "christmas") {
    modalBgClass = "bg-[#091f15] text-white border border-amber-400/30";
    modalBorderClass = "border-amber-400/20";
    modalSectionBoxClass = "border-amber-400/25 bg-[#0f2b1d]";
    addBtnClass = "bg-gradient-to-r from-red-600 via-rose-600 to-emerald-800 border border-amber-300 text-white shadow-red-500/40";
  } else if (activeTheme === "tet") {
    modalBgClass = "bg-[#180307] text-white border border-amber-400/40 shadow-2xl";
    modalBorderClass = "border-amber-400/30";
    modalSectionBoxClass = "border-amber-400/35 bg-[#26050b]";
    addBtnClass = "bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 border border-amber-300 text-amber-100 shadow-[0_4px_20px_rgba(225,29,72,0.6)]";
  }

  const priceTextClass = isDarkTheme ? "text-amber-300" : "text-orange-600";
  const badgeMutedClass = isDarkTheme ? "bg-white/10 text-stone-200" : "bg-stone-100 text-stone-600";
  const toppingCountBadgeClass = isDarkTheme
    ? "bg-white/10 text-amber-300"
    : "border border-orange-200 bg-orange-50 text-orange-700";
  const optionSelectedClass = isDarkTheme
    ? "border-amber-400 bg-amber-400/20 font-bold text-white"
    : "border-emerald-500 bg-emerald-50/80 font-bold text-stone-950";
  const optionDefaultClass = isDarkTheme
    ? "border-stone-400/20 bg-black/10 hover:border-amber-400/50 text-white"
    : "border-stone-200 bg-stone-50/80 hover:border-orange-300 text-stone-900";
  const toppingMinusActiveClass = isDarkTheme
    ? "border-amber-400 bg-amber-400/20 text-amber-200"
    : "border-orange-300 bg-orange-50 text-orange-700";
  const toppingMinusIdleClass = isDarkTheme
    ? "border-stone-400/20 bg-black/20 text-stone-300"
    : "border-stone-200 bg-stone-100 text-stone-500";
  const qtyMinusClass = isDarkTheme
    ? "border-stone-400/30 bg-black/20 text-white hover:bg-black/30"
    : "border-stone-300 bg-stone-100 text-stone-700 hover:bg-stone-200";
  const qtyPlusClass = isDarkTheme
    ? "border-amber-400 bg-gradient-to-r from-red-600 to-rose-600 text-white"
    : "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600";
  const imageWrapClass = isDarkTheme ? "bg-black/30" : "bg-stone-100";

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={openConfigurator}
        className={`${trigger ? "block w-full text-left" : "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white"} ${disabled ? "cursor-not-allowed" : ""}`}
      >
        {trigger ?? (
          <>
            <ShoppingCart className="h-4 w-4" />
            Chọn món
          </>
        )}
      </button>

      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm md:items-center">
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />
          <div className={`relative z-10 flex h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] shadow-2xl md:h-auto md:max-h-[92vh] md:rounded-[2rem] ${modalBgClass}`}>
            <div className={`flex items-center justify-between border-b px-5 py-4 ${modalBorderClass}`}>
              <div className="min-w-0">
                <h3 className="truncate text-2xl font-bold">{item.name}</h3>
                <p className="mt-1 text-xs opacity-75">{disabled ? "Món này hiện đang hết hàng" : "Chọn topping, lưu ý và số lượng cho món uống của bạn"}</p>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-400/30 opacity-80 hover:opacity-100"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-40 pt-5 md:px-6">
              <div className={`overflow-hidden rounded-[1.75rem] ${imageWrapClass}`}>
                {resolvedImageUrl && !imageFailed ? (
                  <img src={resolvedImageUrl} alt={item.name} className="h-44 w-full object-cover object-center sm:h-52" onError={() => setImageFailed(true)} />
                ) : (
                  <div className="flex h-44 w-full items-center justify-center text-center sm:h-52">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] opacity-60">Món uống</p>
                      <h4 className="mt-2 px-4 text-2xl font-bold">{item.name}</h4>
                    </div>
                  </div>
                )}
              </div>

              {displayDescription ? <p className="mt-3 text-xs sm:text-sm leading-relaxed opacity-80">{displayDescription}</p> : null}

              <div className="mt-5 space-y-6">
                {/* Chọn Size Cốc */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-bold">Chọn size cốc</p>
                    <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${badgeMutedClass}`}>Không bắt buộc</span>
                  </div>

                  <div className={`space-y-2.5 rounded-[1.5rem] border p-3 ${modalSectionBoxClass}`}>
                    <button
                      type="button"
                      disabled={disabled}
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                        selectedVariant?.id === baseVariant?.id ? optionSelectedClass : optionDefaultClass
                      }`}
                      onClick={() => setSelectedVariantId(baseVariant?.id ?? "")}
                    >
                      <div>
                        <p className="text-base font-bold">{baseVariantLabel}</p>
                        <p className="mt-0.5 text-xs opacity-70">Giá gốc của món</p>
                      </div>
                      <span className={`text-base font-bold ${priceTextClass}`}>{formatCurrency(baseVariant?.price ?? 0)}</span>
                    </button>
                    {upsizedVariant && baseVariant && upsizedVariant.id !== baseVariant.id ? (
                      <button
                        type="button"
                        disabled={disabled}
                        className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                          selectedVariant?.id === upsizedVariant.id ? optionSelectedClass : optionDefaultClass
                        }`}
                        onClick={() => setSelectedVariantId(upsizedVariant.id)}
                      >
                        <div>
                          <p className="text-base font-bold">{upsizedVariantLabel}</p>
                          <p className="mt-0.5 text-xs opacity-70">{`Thêm ${formatCurrency(upsizedVariant.price - baseVariant.price)} để lên ${upsizedVariantLabel}`}</p>
                        </div>
                        <span className={`text-base font-bold ${priceTextClass}`}>+{formatCurrency(upsizedVariant.price - baseVariant.price)}</span>
                      </button>
                    ) : null}
                  </div>
                </section>

                {/* Chọn Topping */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-lg font-bold">Thêm topping nhai giòn rụm</p>
                      <p className="text-xs opacity-70">Tối đa 5 phần mỗi loại</p>
                    </div>
                    <span className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${toppingCountBadgeClass}`}>{`${selectedToppingCount} đã chọn`}</span>
                  </div>

                  <div className={`divide-y divide-stone-400/20 rounded-[1.5rem] border ${modalSectionBoxClass}`}>
                    {toppings.map((topping) => {
                      const quantity = toppingState[topping.id] ?? 0;

                      return (
                        <div key={topping.id} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{topping.name}</p>
                            <p className={`text-xs font-bold ${priceTextClass}`}>+{formatCurrency(topping.price)}</p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              disabled={disabled}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                                quantity > 0 ? toppingMinusActiveClass : toppingMinusIdleClass
                              }`}
                              onClick={() =>
                                setToppingState((current) => ({
                                  ...current,
                                  [topping.id]: Math.max((current[topping.id] ?? 0) - 1, 0),
                                }))
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-6 text-center text-base font-bold">{quantity}</span>
                            <button
                              type="button"
                              disabled={disabled}
                              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition hover:brightness-110 ${qtyPlusClass}`}
                              onClick={() =>
                                setToppingState((current) => ({
                                  ...current,
                                  [topping.id]: Math.min((current[topping.id] ?? 0) + 1, 5),
                                }))
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Lưu ý cho quán */}
                <section className="space-y-2">
                  <p className="text-sm font-bold">Lưu ý cho quán ở món này</p>
                  <textarea
                    rows={3}
                    maxLength={180}
                    className="input-field resize-none rounded-2xl text-sm"
                    placeholder="Ví dụ: Ít đá, ít ngọt, để riêng ống hút..."
                    value={itemNote}
                    onChange={(event) => setItemNote(event.target.value)}
                  />
                </section>
              </div>
            </div>

            <div className={`absolute inset-x-0 bottom-0 border-t px-5 py-4 backdrop-blur md:px-6 ${modalBorderClass} ${modalBgClass}`}>
              <div className="mb-3 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={disabled}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${qtyMinusClass}`}
                  onClick={() => setSelectedQuantity((current) => Math.max(current - 1, 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-10 text-center text-xl font-bold">{selectedQuantity} ly</span>
                <button
                  type="button"
                  disabled={disabled || selectedQuantity >= MAX_ORDER_ITEM_QUANTITY}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-50 ${qtyPlusClass}`}
                  onClick={() => setSelectedQuantity((current) => Math.min(current + 1, MAX_ORDER_ITEM_QUANTITY))}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={disabled}
                className={`w-full rounded-2xl py-3.5 text-base font-bold transition active:scale-98 ${disabled ? "cursor-not-allowed opacity-50 bg-stone-700" : addBtnClass}`}
                onClick={addToCart}
              >
                {disabled ? "Món này hiện đang hết hàng" : isAdded ? "✓ Đã thêm vào giỏ!" : `Thêm vào giỏ hàng • ${formatCurrency(totalPrice)}`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
