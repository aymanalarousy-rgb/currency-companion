import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { TOP_STOCKS } from "@/data/topStocks";
import { formatPrice } from "@/lib/format";
import { Input } from "@/components/ui/input";

export const StockCalculator = () => {
  useAdMobBanner("bottom", 2);

  const [amount, setAmount] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("");
  const [mode, setMode] = useState<"toMoney" | "toQty">("toMoney");

  const activeSymbol = selectedSymbol || TOP_STOCKS[0].symbol;
  const active = TOP_STOCKS.find((s) => s.symbol === activeSymbol);

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (!num || !active) return null;
    if (mode === "toMoney")
      return "$" + (num * active.price).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return (num / active.price).toLocaleString("en-US", { maximumFractionDigits: 6 }) + " سهم";
  }, [amount, active, mode]);

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="حاسبة الأسهم"
        subtitle="احسب قيمة أسهمك بالدولار الأمريكي"
      />

      <main className="px-4 py-4 space-y-4">
        <RewardGate
          adUnitId={REWARD_AD_IDS.stocksCalculator}
          title="شاهد إعلاناً لفتح حاسبة الأسهم"
          description="لاستخدام حاسبة الأسهم، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">اختر السهم</label>
              <select
                value={activeSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="w-full rounded-xl border border-border bg-card text-foreground px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {TOP_STOCKS.map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.nameAr} ({s.symbol}) — ${formatPrice(s.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary/60">
              <button
                onClick={() => { setMode("toMoney"); setAmount(""); }}
                className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toMoney" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                أسهم ← دولار
              </button>
              <button
                onClick={() => { setMode("toQty"); setAmount(""); }}
                className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toQty" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                دولار ← أسهم
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {mode === "toMoney" ? "عدد الأسهم" : "المبلغ ($)"}
              </label>
              <Input
                type="number"
                inputMode="decimal"
                placeholder={mode === "toMoney" ? "أدخل عدد الأسهم..." : "أدخل المبلغ بالدولار..."}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-lg py-6 rounded-xl text-center"
              />
            </div>

            {result !== null && (
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {mode === "toMoney" ? "القيمة بالدولار الأمريكي" : "الأسهم التي يمكنك شراءها"}
                </p>
                <p className="text-3xl font-bold text-primary">{result}</p>
                {active && (
                  <p className="text-xs text-muted-foreground">
                    سعر السهم: ${formatPrice(active.price)}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-4 gap-2">
              {["1", "10", "50", "100"].map((v) => (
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
                📢 بيانات الأسهم استرشادية لأكبر الشركات عالمياً
              </p>
            </div>
          </div>
        </RewardGate>
      </main>

      <BottomNavigation />
    </div>
  );
};
