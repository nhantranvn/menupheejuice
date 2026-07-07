const TECHCOMBANK_BIN = "970407";
const PAYMENT_ACCOUNT_NUMBER = "4543888888";
const PAYMENT_ACCOUNT_NAME = "Tr\u1ea7n \u0110\u1ee9c Qu\u00fd Nh\u00e2n";
const PAYMENT_ACCOUNT_NAME_QR = "TRAN DUC QUY NHAN";
const VIET_QR_TEMPLATE = "compact2";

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

export function buildPaymentQrUrl(input: { amount: number; orderCode?: string | null }) {
  const normalizedAmount = normalizeAmount(input.amount);

  if (!normalizedAmount) {
    return null;
  }

  const addInfo = input.orderCode ? `Thanh toan hoa don ${input.orderCode}` : "Thanh toan hoa don";
  const query = new URLSearchParams({
    amount: String(normalizedAmount),
    addInfo,
    accountName: PAYMENT_ACCOUNT_NAME_QR,
  });

  return `https://img.vietqr.io/image/${TECHCOMBANK_BIN}-${PAYMENT_ACCOUNT_NUMBER}-${VIET_QR_TEMPLATE}.jpg?${query.toString()}`;
}
