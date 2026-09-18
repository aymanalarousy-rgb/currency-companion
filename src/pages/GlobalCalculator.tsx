import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { useGlobalRates } from "@/hooks/useGlobalRates";
import { Input } from "@/components/ui/input";

export const GlobalCalculator = () => {
  useAdMobBanner("bottom", 1);
  const { rates, isLoading, lastUpdate } = useGlobalRates();

  const [amount, setAmount] = useState("");
  const [selectedCode, setSelectedCode] = useState("");
  const [mode, setMode] = useState<"toMoney" | "toQty">("toMoney");

  const activeCode = selectedCode || rates[0]?.code || "";
  const active = rates.find((r) => r.code === activeCode);

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (!num || !active || !active.rate) return null;
    if (mode === "toMoney")
      return (
        "$" +
        (num / active.rate).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      );
    return (
      (num * active.rate).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) +
      " " +
      active.code
    );
  }, [amount, active, mode]);

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="حاسبة الأسعار العالمية"
        subtitle="حوّل بين العملات العالمية والدولار الأمريكي"
        lastUpdate={lastUpdate}
      />

      <main className="px-4 py-4 space-y-4">
        <RewardGate
          adUnitId={REWARD_AD_IDS.globalCalculator}
          title="شاهد إعلاناً لفتح حاسبة الأسعار العالمية"
          description="لاستخدام حاسبة الأسعار العالمية، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">جاري تحميل الأسعار...</p>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">اختر العملة</label>
                <select
                  value={activeCode}
                  onChange={(e) => setSelectedCode(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card text-foreground px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {rates.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.flag} {r.nameAr} ({r.code}) — {r.rate}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary/60">
                <button
                  onClick={() => { setMode("toMoney"); setAmount(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toMoney" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  {active?.code ?? "عملة"} ← دولار
                </button>
                <button
                  onClick={() => { setMode("toQty"); setAmount(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toQty" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  دولار ← {active?.code ?? "عملة"}
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  {mode === "toMoney" ? `المبلغ (${active?.code ?? ""})` : "المبلغ ($)"}
                </label>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder={mode === "toMoney" ? "أدخل المبلغ بالعملة..." : "أدخل المبلغ بالدولار..."}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-lg py-6 rounded-xl text-center"
                />
              </div>

              {result !== null && (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {mode === "toMoney" ? "القيمة بالدولار الأمريكي" : `القيمة بـ${active?.nameAr ?? ""}`}
                  </p>
                  <p className="text-3xl font-bold text-primary">{result}</p>
                  {active && (
                    <p className="text-xs text-muted-foreground">
                      1 دولار = {active.rate} {active.code}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {["10", "50", "100", "1000"].map((v) => (
                  <button
                    key={v}
                    onClick={() => setAmount(v)}
                    className="py-2 rounded-xl bg-secondary text-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                  >
                    {v}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                <p className="text-xs text-muted-foreground text-center">
                  📢 الأسعار مقابل الدولار الأمريكي وتُحدّث تلقائياً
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
