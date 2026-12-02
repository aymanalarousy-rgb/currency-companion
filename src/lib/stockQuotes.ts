import { StockAsset, TOP_STOCKS } from "../data/topStocks";

export function selectStockQuotes(input: unknown): StockAsset[] {
  if (!Array.isArray(input)) return [];
  return TOP_STOCKS.flatMap((stock) => {
    const quote = input.find((item) => item && typeof item === "object" && item.symbol === stock.symbol);
    if (!quote || typeof quote.price !== "number" || !Number.isFinite(quote.price) || quote.price <= 0
      || typeof quote.change !== "number" || !Number.isFinite(quote.change)
      || typeof quote.marketCap !== "number" || !Number.isFinite(quote.marketCap) || quote.marketCap < 0
      || quote.currency !== stock.currency) return [];
    return [{ ...stock, price: quote.price, change: quote.change, marketCap: quote.marketCap }];
  });
}