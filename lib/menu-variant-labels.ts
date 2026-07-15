const SIZE_LABEL_BY_ML: Record<number, string> = {
  500: "Size M",
  700: "Size L",
};

const LEGACY_VARIANT_LABELS: Record<string, string> = {
  "Cốc 500ml": "Size M",
  "Cốc 700ml": "Size L",
};

export function getMenuVariantDisplayName(name?: string | null, sizeMl?: number | null) {
  if (typeof sizeMl === "number" && SIZE_LABEL_BY_ML[sizeMl]) {
    return SIZE_LABEL_BY_ML[sizeMl];
  }

  if (name && LEGACY_VARIANT_LABELS[name]) {
    return LEGACY_VARIANT_LABELS[name];
  }

  return name ?? "Size tiêu chuẩn";
}
