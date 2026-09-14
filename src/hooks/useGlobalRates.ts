import { useCallback, useEffect, useState } from "react";
import { GlobalCurrencyRate } from "@/types/currency";

const API_URL = "https://open.er-api.com/v6/latest/USD";
const PREV_KEY = "global_rates_prev";

const CURRENCIES: Omit<GlobalCurrencyRate, "rate" | "change">[] = [
  { code: "USD", name: "US Dollar", nameAr: "الدولار الأمريكي", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", nameAr: "اليورو", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", nameAr: "الجنيه الإسترليني", flag: "🇬🇧" },
  { code: "CHF", name: "Swiss Franc", nameAr: "الفرنك السويسري", flag: "🇨🇭" },
  { code: "JPY", name: "Japanese Yen", nameAr: "الين الياباني", flag: "🇯🇵" },
];

const readPrev = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem(PREV_KEY) || "{}");
  } catch {
    return {};
  }
};

export const useGlobalRates = () => {
  const [rates, setRates] = useState<GlobalCurrencyRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string>("");

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("bad response");
      const json = await res.json();
      const apiRates: Record<string, number> = json?.rates || {};
      const prev = readPrev();

      const next = CURRENCIES.map((c) => {
        const rate = Number(apiRates[c.code]) || 0;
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

      setRates(next);
      setError(null);
      setLastUpdate(
        new Date(
          json?.time_last_update_unix ? json.time_last_update_unix * 1000 : Date.now()
        ).toLocaleString("ar-LY")
      );
    } catch (err) {
      console.error("Failed to load global rates:", err);
      setError("فشل في تحميل الأسعار العالمية");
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
