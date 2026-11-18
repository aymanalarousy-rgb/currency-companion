import { useCallback, useEffect, useState } from "react";
import { GlobalCurrencyRate } from "@/types/currency";

const PREV_KEY = "global_rates_prev";
const CACHE_KEY = "global_rates_cache";

const CURRENCIES: Omit<GlobalCurrencyRate, "rate" | "change">[] = [
  { code: "USD", name: "US Dollar", nameAr: "الدولار الأمريكي", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", nameAr: "اليورو", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", nameAr: "الجنيه الإسترليني", flag: "🇬🇧" },
  { code: "CHF", name: "Swiss Franc", nameAr: "الفرنك السويسري", flag: "🇨🇭" },
  { code: "JPY", name: "Japanese Yen", nameAr: "الين الياباني", flag: "🇯🇵" },
];

interface CachedRates {
  rates: GlobalCurrencyRate[];
  lastUpdate: string;
}

const readPrev = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(PREV_KEY) || "{}");
  } catch {
    return {};
  }
};

const readCache = (): CachedRates | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedRates;
    if (!Array.isArray(parsed?.rates) || !parsed.rates.length) return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeCache = (cache: CachedRates) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage errors
  }
};

// Each source returns a map of currency code -> rate against USD, plus the update time.
const SOURCES: Array<() => Promise<{ map: Record<string, number>; updatedAt: number }>> = [
  async () => {
    const res = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!res.ok) throw new Error("bad response");
    const json = await res.json();
    return {
      map: json?.rates || {},
      updatedAt: json?.time_last_update_unix ? json.time_last_update_unix * 1000 : Date.now(),
    };
  },
  async () => {
    const res = await fetch("https://latest.currency-api.pages.dev/v1/currencies/usd.json");
    if (!res.ok) throw new Error("bad response");
    const json = await res.json();
    const usd: Record<string, number> = json?.usd || {};
    const map: Record<string, number> = {};
    CURRENCIES.forEach((c) => {
      const v = usd[c.code.toLowerCase()];
      if (typeof v === "number") map[c.code] = v;
    });
    return { map, updatedAt: json?.date ? new Date(json.date).getTime() : Date.now() };
  },
  async () => {
    const res = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json");
    if (!res.ok) throw new Error("bad response");
    const json = await res.json();
    const usd: Record<string, number> = json?.usd || {};
    const map: Record<string, number> = {};
    CURRENCIES.forEach((c) => {
      const v = usd[c.code.toLowerCase()];
      if (typeof v === "number") map[c.code] = v;
    });
    return { map, updatedAt: json?.date ? new Date(json.date).getTime() : Date.now() };
  },
];

const fetchFromAnySource = async () => {
  let lastError: unknown = null;
  for (const source of SOURCES) {
    try {
      const result = await source();
      if (Object.keys(result.map).length) return result;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("no data");
};

export const useGlobalRates = () => {
  const [rates, setRates] = useState<GlobalCurrencyRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const { map, updatedAt } = await fetchFromAnySource();
      const prev = readPrev();

      const next = CURRENCIES.map((c) => {
        const rate = Number(map[c.code]) || 0;
        const before = prev[c.code];
        const change =
          before && before > 0
            ? parseFloat((((rate - before) / before) * 100).toFixed(2))
            : 0;
        return { ...c, rate, change };
      }).filter((c) => c.rate > 0);

      if (!next.length) throw new Error("no data");

      const snapshot: Record<string, number> = {};
      next.forEach((c) => (snapshot[c.code] = c.rate));
      try {
        localStorage.setItem(PREV_KEY, JSON.stringify(snapshot));
      } catch {
        // ignore storage errors
      }

      const updateLabel = new Date(updatedAt).toLocaleString("ar-LY");
      setRates(next);
      setError(null);
      setLastUpdate(updateLabel);
      writeCache({ rates: next, lastUpdate: updateLabel });
    } catch (err) {
      console.error("Failed to load global rates:", err);
      const cached = readCache();
      if (cached) {
        // Keep showing the last known prices instead of an empty error page.
        setRates(cached.rates);
        setLastUpdate(cached.lastUpdate);
        setError(null);
      } else {
        setError("فشل في تحميل الأسعار العالمية");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [load]);

  return { rates, isLoading, error, lastUpdate, refresh: load };
};
