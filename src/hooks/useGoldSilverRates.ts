import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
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
    let cancelled = false;

    // Emergency fallback: Firebase Firestore collection "gold_silver"
    const loadFromFirebase = async () => {
      try {
        const snap = await getDocs(query(collection(db, "gold_silver"), orderBy("order", "asc")));
        if (cancelled) return;
        let last = new Date().toLocaleString("ar-LY");
        const rows: MetalRate[] = snap.docs.map((d) => {
          const x = d.data() as Record<string, any>;
          if (x.updatedAt?.toDate) last = x.updatedAt.toDate().toLocaleString("ar-LY");
          const category = x.category || "gold";
          return {
            id: d.id,
            name: x.name || "",
            nameAr: x.nameAr || "",
            rate: Number(x.rate) || 0,
            change: Number(x.change) || 0,
            icon: x.icon || (category === "gold" ? "🟨" : "⚪️"),
            category,
          };
        });
        if (!rows.length) throw new Error("no firebase data");
        setState({
          gold: rows.filter((r) => r.category === "gold"),
          silver: rows.filter((r) => r.category !== "gold"),
          all: rows,
          lastUpdate: last,
          loading: false,
          error: null,
        });
      } catch (err) {
        console.error("Gold/silver Firebase fallback failed:", err);
        if (cancelled) return;
        setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
      }
    };

    const load = async () => {
      let data: any[] | null = null;
      let error: unknown = null;
      try {
        const res = await supabase
          .from("gold_silver_rates")
          .select("*")
          .order("sort_order", { ascending: true });
        data = res.data;
        error = res.error;
      } catch (e) {
        error = e;
      }

      if (cancelled) return;

      if (error || !data || data.length === 0) {
        if (error) console.error("Error fetching gold/silver rates:", error);
        await loadFromFirebase();
        return;
      }

      const rows: MetalRate[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        nameAr: row.name_ar,
        rate: Number(row.rate) || 0,
        change: Number(row.change) || 0,
        icon: row.icon,
        category: row.category,
      }));

      const latest = data.reduce<string | null>(
        (acc, row) => (!acc || row.updated_at > acc ? row.updated_at : acc),
        null
      );

      setState({
        gold: rows.filter((r) => r.category === "gold"),
        silver: rows.filter((r) => r.category !== "gold"),
        all: rows,
        lastUpdate: new Date(latest ?? Date.now()).toLocaleString("ar-LY"),
        loading: false,
        error: null,
      });
    };

    load();

    const channel = supabase
      .channel("gold-silver-rates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gold_silver_rates" },
        () => load()
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  return state;
};
