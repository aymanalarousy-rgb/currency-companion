import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StockAsset, TOP_STOCKS } from "@/data/topStocks";

const CACHE_KEY = "stock_rates_cache";
const REFRESH_INTERVAL = 10 * 60 * 1000;

export type StockRateSource = "live" | "cache" | "snapshot";

interface CachedStocks {
  stocks: StockAsset[];
  lastUpdate: string;
}

interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  marketCap: number;
  currency: string;
  delayed: boolean;
}

const readCache = (): CachedStocks | null => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || "null") as CachedStocks | null;
    if (!parsed || !Array.isArray(parsed.stocks) || !parsed.stocks.length) return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeCache = (cache: CachedStocks) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage can be unavailable in private browsing; live quotes still work.
  }
};

export function useStockRates() {
  const [initialCache] = useState<CachedStocks | null>(() => readCache());
  const [stocks, setStocks] = useState<StockAsset[]>(initialCache?.stocks ?? TOP_STOCKS);
  const [source, setSource] = useState<StockRateSource>(initialCache ? "cache" : "snapshot");
  const [lastUpdate, setLastUpdate] = useState(initialCache?.lastUpdate ?? "");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [delayed, setDelayed] = useState(true);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("fetch-stock-prices");
      if (error) throw error;

      const quotes = (data?.quotes ?? []) as StockQuote[];
      const quotesBySymbol = new Map(quotes.map((quote) => [quote.symbol, quote]));
      let received = 0;

      const next = TOP_STOCKS.map((stock) => {
        const quote = quotesBySymbol.get(stock.symbol);
        if (!quote || !Number.isFinite(quote.price) || quote.price <= 0) return stock;
        received += 1;
        return {
          ...stock,
          price: quote.price,
          change: quote.change,
          marketCap: quote.marketCap,
          currency: quote.currency,
        };
      });

      if (!received) throw new Error("No stock quotes returned");

      const updateLabel = new Date().toLocaleString("ar-LY", {
        dateStyle: "short",
        timeStyle: "short",
      });
      setStocks(next);
      setLastUpdate(updateLabel);
      setSource("live");
      setDelayed(quotes.some((quote) => quote.delayed));
      writeCache({ stocks: next, lastUpdate: updateLabel });
    } catch (error) {
      console.error("Failed to load stock prices:", error);
      const cached = readCache();
      if (cached) {
        setStocks(cached.stocks);
        setLastUpdate(cached.lastUpdate);
        setSource("cache");
      } else {
        setStocks(TOP_STOCKS);
        setLastUpdate("");
        setSource("snapshot");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => load(), REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [load]);

  return {
    stocks,
    source,
    lastUpdate,
    loading,
    refreshing,
    delayed,
    refresh: () => load(true),
  };
}
