import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/integrations/firebase/config";

export interface MetalRate {
  id: string;
  name: string;
  nameAr: string;
  rate: number;
  change: number;
  icon: string;
  category: string;
}

interface GoldSilverState {
  gold: MetalRate[];
  silver: MetalRate[];
  all: MetalRate[];
  lastUpdate: string;
  loading: boolean;
  error: string | null;
}

const emptyState: GoldSilverState = {
  gold: [],
  silver: [],
  all: [],
  lastUpdate: new Date().toLocaleString("ar-LY"),
  loading: true,
  error: null,
};

export const useGoldSilverRates = () => {
  const [state, setState] = useState<GoldSilverState>(emptyState);

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "gold_silver"), orderBy("order", "asc")),
      (snapshot) => {
        if (snapshot.empty) {
          setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
          return;
        }
        let latest = 0;
        const rows: MetalRate[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          const timestamp = data.updatedAt?.toMillis?.();
          if (typeof timestamp === "number") latest = Math.max(latest, timestamp);
          const category = data.category || "gold";
          return {
            id: doc.id,
            name: data.name || "",
            nameAr: data.nameAr || "",
            rate: Number(data.rate) || 0,
            change: Number(data.change) || 0,
            icon: data.icon || (category === "gold" ? "🟨" : "⚪️"),
            category,
          };
        });
        setState({
          gold: rows.filter((row) => row.category === "gold"),
          silver: rows.filter((row) => row.category !== "gold"),
          all: rows,
          lastUpdate: new Date(latest || Date.now()).toLocaleString("ar-LY"),
          loading: false,
          error: null,
        });
      },
      (error) => {
        console.error("Firebase gold/silver subscription failed:", error);
        setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
      }
    );
  }, []);

  return state;
};
