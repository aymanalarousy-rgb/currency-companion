import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StockAsset } from "@/data/topStocks";
import { selectStockQuotes } from "@/lib/stockQuotes";

// Old caches could contain hardcoded snapshot rows mixed with real quotes.
const CACHE_KEY = "stock_rates_cache_v2";
const REFRESH_INTERVAL = 10 * 60 * 1000;

export type StockRateSource = "live" | "cache" | "unavailable";

interface CachedStocks {
  stocks: StockAsset[];
  lastUpdate: string;
}

const readCache = (): CachedStocks | null => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || "null") as CachedStocks | null;
    if (!parsed || typeof parsed.lastUpdate !== "string") return null;
    const stocks = selectStockQuotes(parsed.stocks);
    return stocks.length ? { stocks, lastUpdate: parsed.lastUpdate } : null;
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
  const [stocks, setStocks] = useState<StockAsset[]>(initialCache?.stocks ?? []);
  const [source, setSource] = useState<StockRateSource>(initialCache ? "cache" : "unavailable");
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

      const next = selectStockQuotes(data?.quotes);
      if (!next.length) throw new Error("No stock quotes returned");

      const updateLabel = new Date().toLocaleString("ar-LY", {
        dateStyle: "short",
        timeStyle: "short",
      });
      setStocks(next);
      setLastUpdate(updateLabel);
      setSource("live");
      setDelayed(data.quotes.some((quote: { delayed?: boolean }) => quote.delayed));
      writeCache({ stocks: next, lastUpdate: updateLabel });
    } catch (error) {
      console.error("Failed to load stock prices:", error);
      const cached = readCache();
      if (cached) {
        setStocks(cached.stocks);
        setLastUpdate(cached.lastUpdate);
        setSource("cache");
      } else {
        setStocks([]);
        setLastUpdate("");
        setSource("unavailable");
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
