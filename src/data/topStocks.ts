export interface StockAsset {
  symbol: string;
  name: string;
  nameAr: string;
  logo: string;
  price: number;
  change: number;
  marketCap: number;
  currency: string;
}

// Company metadata only; prices must come from validated provider quotes.
export const TOP_STOCKS: Omit<StockAsset, "price" | "change" | "marketCap">[] = [
  { symbol: "NVDA", name: "NVIDIA", nameAr: "إنفيديا", logo: "🟩", currency: "USD" },
  { symbol: "AAPL", name: "Apple", nameAr: "أبل", logo: "🍎", currency: "USD" },
  { symbol: "MSFT", name: "Microsoft", nameAr: "مايكروسوفت", logo: "🪟", currency: "USD" },
  { symbol: "GOOGL", name: "Alphabet", nameAr: "ألفابت (جوجل)", logo: "🔤", currency: "USD" },
  { symbol: "AMZN", name: "Amazon", nameAr: "أمازون", logo: "📦", currency: "USD" },
  { symbol: "META", name: "Meta Platforms", nameAr: "ميتا", logo: "🔵", currency: "USD" },
  { symbol: "AVGO", name: "Broadcom", nameAr: "برودكوم", logo: "🔗", currency: "USD" },
  { symbol: "TSLA", name: "Tesla", nameAr: "تسلا", logo: "🚗", currency: "USD" },
  { symbol: "TSM", name: "TSMC", nameAr: "تي إس إم سي", logo: "🧩", currency: "USD" },
  { symbol: "BRK.B", name: "Berkshire Hathaway", nameAr: "بيركشاير هاثاواي", logo: "🏦", currency: "USD" },
  { symbol: "2222.SR", name: "Saudi Aramco", nameAr: "أرامكو السعودية", logo: "🛢️", currency: "SAR" },
  { symbol: "LLY", name: "Eli Lilly", nameAr: "إيلي ليلي", logo: "💊", currency: "USD" },
  { symbol: "JPM", name: "JPMorgan Chase", nameAr: "جي بي مورجان", logo: "🏛️", currency: "USD" },
  { symbol: "V", name: "Visa", nameAr: "فيزا", logo: "💳", currency: "USD" },
  { symbol: "WMT", name: "Walmart", nameAr: "وول مارت", logo: "🛒", currency: "USD" },
];
