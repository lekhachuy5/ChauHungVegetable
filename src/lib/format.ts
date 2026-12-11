export const MARKET_PRICE_LABEL = "Giá theo ngày";

export function isMarketPrice(price: number | null | undefined) {
  return price == null || price === 0;
}

/** 45000 → "45.000đ" */
export function formatVnd(amount: number) {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

/** "45.000đ / kg" hoặc "Giá theo ngày" */
export function formatPrice(price: number | null | undefined, unit?: string) {
  if (isMarketPrice(price)) return MARKET_PRICE_LABEL;
  return unit ? `${formatVnd(price!)} / ${unit}` : formatVnd(price!);
}

/** "08/12" */
export function formatShortDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;
}
