import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { useGoldSilverRates } from "@/hooks/useGoldSilverRates";
import { Input } from "@/components/ui/input";

const formatLyd = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export const GoldCalculator = () => {
  useAdMobBanner("bottom", 1);
  const { all, lastUpdate, loading } = useGoldSilverRates();

  const [grams, setGrams] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [mode, setMode] = useState<"toMoney" | "toWeight">("toMoney");

  const activeId = selectedId || all[0]?.id || "";
  const active = all.find((a) => a.id === activeId);

  const result = useMemo(() => {
    const num = parseFloat(grams);
    if (!num || !active) return null;
    if (mode === "toMoney") return formatLyd(num * active.rate) + " د.ل";
    return (num / active.rate).toLocaleString("en-US", { maximumFractionDigits: 6 }) + " جرام";
  }, [grams, active, mode]);

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="حاسبة الذهب والفضة"
        subtitle="احسب قيمة الذهب أو الفضة بالدينار الليبي"
        lastUpdate={lastUpdate}
      />

      <main className="px-4 py-4 space-y-4">
        <RewardGate
          adUnitId={REWARD_AD_IDS.goldCalculator}
          title="شاهد إعلاناً لفتح حاسبة الذهب والفضة"
          description="لاستخدام حاسبة الذهب والفضة، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          {loading ? (
            <p className="text-center text-muted-foreground py-8">جاري تحميل الأسعار...</p>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">اختر النوع</label>
                <select
                  value={activeId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card text-foreground px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {all.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.icon} {a.nameAr} — {formatLyd(a.rate)} د.ل
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary/60">
                <button
                  onClick={() => { setMode("toMoney"); setGrams(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toMoney" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  جرام ← دينار
                </button>
                <button
                  onClick={() => { setMode("toWeight"); setGrams(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toWeight" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  دينار ← جرام
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  {mode === "toMoney" ? "الوزن (جرام)" : "المبلغ (د.ل)"}
                </label>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder={mode === "toMoney" ? "أدخل الوزن بالجرام..." : "أدخل المبلغ بالدينار..."}
                  value={grams}
                  onChange={(e) => setGrams(e.target.value)}
                  className="text-lg py-6 rounded-xl text-center"
                />
              </div>

              {result !== null && (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {mode === "toMoney" ? "القيمة بالدينار الليبي" : "الوزن الذي يمكنك شراءه"}
                  </p>
                  <p className="text-3xl font-bold text-primary">{result}</p>
                  {active && (
                    <p className="text-xs text-muted-foreground">
                      سعر الجرام: {formatLyd(active.rate)} د.ل
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {["1", "5", "10", "100"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setGrams(v)}
                    className="py-2 rounded-xl bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                  >
                    {v}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                <p className="text-xs text-muted-foreground text-center">
                  📢 الأسعار للجرام بالدينار الليبي وتُحدّث يومياً
                </p>
              </div>
            </div>
          )}
        </RewardGate>
      </main>

      <BottomNavigation />
    </div>
  );
};
