const TECHCOMBANK_BIN = "970407";
const PAYMENT_ACCOUNT_NUMBER = "196466888890";
const PAYMENT_ACCOUNT_NAME = "D\u01b0\u01a1ng Th\u1ecb Th\u1eafm";
const PAYMENT_ACCOUNT_NAME_QR = "DUONG THI THAM";
const VIET_QR_TEMPLATE = "compact2";

export const FALLBACK_PAYMENT_QR_IMAGE = "/payment-qr-tham.jpg";

function normalizeAmount(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  return Math.round(amount);
}

export function parsePaymentAmount(value: string | undefined) {
  if (!value) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  return normalizeAmount(parsed);
}

export function getPaymentRecipient() {
  return {
    bankName: "Techcombank",
    accountNumber: PAYMENT_ACCOUNT_NUMBER,
    accountName: PAYMENT_ACCOUNT_NAME,
  };
}

export function buildTransferContent(customerName?: string | null) {
  const normalizedName = customerName?.trim();

  if (!normalizedName) {
    return "Chuyen khoan";
  }

  return `${normalizedName} chuyen khoan`;
}

export function buildPaymentQrUrl(input: { amount: number; customerName?: string | null }) {
  const normalizedAmount = normalizeAmount(input.amount);

  if (!normalizedAmount) {
    return null;
  }

  const addInfo = buildTransferContent(input.customerName);
  const query = new URLSearchParams({
    amount: String(normalizedAmount),
    addInfo,
    accountName: PAYMENT_ACCOUNT_NAME_QR,
  });

  return `https://img.vietqr.io/image/${TECHCOMBANK_BIN}-${PAYMENT_ACCOUNT_NUMBER}-${VIET_QR_TEMPLATE}.png?${query.toString()}`;
}
