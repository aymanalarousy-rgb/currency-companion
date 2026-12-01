export function formatMarketCap(value: number, currency = "USD"): string {
  if (!value) return "-";
  const unit = currency === "USD" ? "$" : currency === "SAR" ? "ر.س" : currency;
  if (value >= 1e12) return `${(value / 1e12).toFixed(2)} تريليون ${unit}`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)} مليار ${unit}`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)} مليون ${unit}`;
  return `${value.toFixed(2)} ${unit}`;
}

export function formatBigUsd(value: number): string {
  return formatMarketCap(value, "USD");
}

export function formatPrice(value: number): string {
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (value >= 1) return value.toFixed(2);
  return value.toFixed(4);
}

export function formatStockPrice(value: number, currency = "USD"): string {
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === "USD") return `$${formatted}`;
  if (currency === "SAR") return `${formatted} ر.س`;
  return `${formatted} ${currency}`;
}
