import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/integrations/firebase/config";
import { CurrencyRate } from "@/types/currency";

interface LocalMarketState {
  dollar: CurrencyRate[];
  euro: CurrencyRate[];
  transfers: CurrencyRate[];
  lastUpdate: string;
  loading: boolean;
  error: string | null;
  source: "cloud" | "firebase" | null;
}

const emptyState: LocalMarketState = {
  dollar: [],
  euro: [],
  transfers: [],
  lastUpdate: new Date().toLocaleString("ar-LY"),
  loading: true,
  error: null,
  source: null,
};

const bucket = (rows: CurrencyRate[]) => {
  const dollar: CurrencyRate[] = [];
  const euro: CurrencyRate[] = [];
  const transfers: CurrencyRate[] = [];
  rows.forEach((rate) => {
    switch (rate.category) {
      case "dollar":
        dollar.push(rate);
        break;
      case "euro":
        euro.push(rate);
        break;
      default:
        transfers.push(rate);
        break;
    }
  });
  return { dollar, euro, transfers };
};

export const useLocalMarketRates = () => {
  const [state, setState] = useState<LocalMarketState>(emptyState);

  useEffect(() => {
    return onSnapshot(
      collection(db, "local_market"),
      (snapshot) => {
        // Only ordered canonical documents belong in the eight-rate display.
        const docs = snapshot.docs
          .filter((doc) => doc.data().order != null)
          .sort((a, b) => Number(a.data().order) - Number(b.data().order));
        if (!docs.length) {
          setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
          return;
        }
        let latest = 0;
        const rows: CurrencyRate[] = docs.map((doc) => {
          const data = doc.data();
          const timestamp = data.updatedAt?.toMillis?.();
          if (typeof timestamp === "number") latest = Math.max(latest, timestamp);
          return {
            id: doc.id,
            name: data.name || "",
            nameAr: data.nameAr || "",
            rate: Number(data.rate) || 0,
            change: Number(data.change) || 0,
            flag: data.flag || "",
            category: data.category,
          };
        });
        setState({
          ...bucket(rows),
          lastUpdate: new Date(latest || Date.now()).toLocaleString("ar-LY"),
          loading: false,
          error: null,
          source: "firebase",
        });
      },
      (error) => {
        console.error("Firebase local market subscription failed:", error);
        setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
      }
    );
  }, []);

  return state;
};
