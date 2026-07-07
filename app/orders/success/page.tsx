export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import { auth } from "@/auth";
import { buildPaymentQrUrl, getPaymentRecipient, parsePaymentAmount } from "@/lib/payment-qr";
import { formatCurrency } from "@/lib/utils";

type OrderSuccessPageProps = {
  searchParams: {
    orderCode?: string;
    totalAmount?: string;
  };
};

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
  const session = await auth();
  const totalAmount = parsePaymentAmount(searchParams.totalAmount);
  const paymentRecipient = getPaymentRecipient();
  const successBadgeText = "\u0110\u1eb7t m\u00f3n th\u00e0nh c\u00f4ng";
  const successHeadingText = "Qu\u00e1n \u0111\u00e3 nh\u1eadn \u0111\u01b0\u1ee3c \u0111\u01a1n h\u00e0ng c\u1ee7a b\u1ea1n.";
  const pendingOrderText = "\u0111ang \u0111\u01b0\u1ee3c t\u1ea1o";
  const orderSummaryText =
    "H\u00e3y l\u01b0u l\u1ea1i m\u00e3 n\u00e0y \u0111\u1ec3 qu\u00e1n h\u1ed7 tr\u1ee3 tra c\u1ee9u nhanh. N\u1ebfu b\u1ea1n \u0111\u00e3 \u0111\u0103ng nh\u1eadp tr\u01b0\u1edbc \u0111\u00f3, \u0111\u01a1n c\u0169ng s\u1ebd xu\u1ea5t hi\u1ec7n trong m\u1ee5c \u0111\u01a1n c\u1ee7a t\u00f4i.";
  const paymentTitleText = "Qu\u00e9t m\u00e3 \u0111\u1ec3 thanh to\u00e1n";
  const paymentMessageText = "C\u1ea3m \u01a1n b\u1ea1n \u0111\u00e3 \u0111\u1eb7t h\u00e0ng. S\u1ed1 ti\u1ec1n c\u1ea7n thanh to\u00e1n cho \u0111\u01a1n h\u00e0ng l\u00e0";
  const bankLabelText = "Ng\u00e2n h\u00e0ng";
  const accountNumberLabelText = "S\u1ed1 t\u00e0i kho\u1ea3n";
  const accountNameLabelText = "Ch\u1ee7 t\u00e0i kho\u1ea3n";
  const transferContentLabelText = "N\u1ed9i dung thanh to\u00e1n";
  const qrAltText = "M\u00e3 QR thanh to\u00e1n \u0111\u01a1n h\u00e0ng";
  const orderMoreText = "\u0110\u1eb7t th\u00eam m\u00f3n";
  const myOrdersText = "Xem \u0111\u01a1n c\u1ee7a t\u00f4i";
  const backToCartText = "Quay l\u1ea1i gi\u1ecf h\u00e0ng";
  const paymentQrUrl = totalAmount
    ? buildPaymentQrUrl({
        amount: totalAmount,
        orderCode: searchParams.orderCode,
      })
    : null;
  const transferContent = searchParams.orderCode
    ? `thanh to\u00e1n h\u00f3a \u0111\u01a1n ${searchParams.orderCode}`
    : "thanh to\u00e1n h\u00f3a \u0111\u01a1n";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 items-center py-10">
      <section className="surface w-full p-8 text-center sm:p-10">
        <span className="inline-flex rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">{successBadgeText}</span>
        <h1 className="mt-5 text-4xl font-bold">{successHeadingText}</h1>
        <p className="mt-4 text-lg leading-8 text-stone-600">
          {"M\u00e3 \u0111\u01a1n c\u1ee7a b\u1ea1n l\u00e0"}{" "}
          <span className="font-semibold text-stone-950">{searchParams.orderCode ? `#${searchParams.orderCode}` : pendingOrderText}</span>.
          {" "}{orderSummaryText}
        </p>

        {totalAmount && paymentQrUrl ? (
          <div className="mt-8 rounded-[2rem] border border-stone-200 bg-stone-50/80 p-5 text-left sm:p-6">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-600">{paymentTitleText}</p>
              <p className="mt-3 text-base leading-7 text-stone-600 sm:text-lg">
                {paymentMessageText}{" "}
                <span className="font-semibold text-stone-950">{formatCurrency(totalAmount)}</span>.
              </p>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-center">
              <div className="space-y-3 rounded-[1.5rem] bg-white p-5 shadow-[0_18px_40px_-28px_rgba(28,25,23,0.28)]">
                <div>
                  <p className="text-sm text-stone-500">{bankLabelText}</p>
                  <p className="mt-1 text-lg font-semibold text-stone-950">{paymentRecipient.bankName}</p>
                </div>
                <div>
                  <p className="text-sm text-stone-500">{accountNumberLabelText}</p>
                  <p className="mt-1 text-lg font-semibold text-stone-950">{paymentRecipient.accountNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-stone-500">{accountNameLabelText}</p>
                  <p className="mt-1 text-lg font-semibold text-stone-950">{paymentRecipient.accountName}</p>
                </div>
                <div>
                  <p className="text-sm text-stone-500">{transferContentLabelText}</p>
                  <p className="mt-1 text-sm font-medium text-stone-700">{transferContent}</p>
                </div>
              </div>

              <div className="mx-auto w-full max-w-[320px] rounded-[1.75rem] bg-white p-4 shadow-[0_18px_40px_-28px_rgba(28,25,23,0.28)]">
                <Image
                  src={paymentQrUrl}
                  alt={qrAltText}
                  width={320}
                  height={320}
                  className="mx-auto aspect-square w-full rounded-[1.25rem] object-contain"
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/menu" className="button-primary">
            {orderMoreText}
          </Link>
          {session?.user ? (
            <Link href="/orders" className="button-secondary">
              {myOrdersText}
            </Link>
          ) : (
            <Link href="/cart" className="button-secondary">
              {backToCartText}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
