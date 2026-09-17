import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

    const load = async () => {
      const { data, error } = await supabase
        .from("gold_silver_rates")
        .select("*")
        .order("sort_order", { ascending: true });

      if (cancelled) return;

      if (error || !data) {
        console.error("Error fetching gold/silver rates:", error);
        setState((prev) => ({ ...prev, loading: false, error: "فشل في تحميل البيانات" }));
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
