import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { useCryptoRates } from "@/hooks/useCryptoRates";
import { formatPrice } from "@/lib/format";
import { Input } from "@/components/ui/input";

export const CryptoCalculator = () => {
  useAdMobBanner("bottom", 3);
  const { assets, loading, lastUpdate } = useCryptoRates();

  const [amount, setAmount] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [mode, setMode] = useState<"toMoney" | "toQty">("toMoney");

  const activeId = selectedId || assets[0]?.id || "";
  const active = assets.find((a) => a.id === activeId);

  const result = useMemo(() => {
    const num = parseFloat(amount);
    if (!num || !active) return null;
    if (mode === "toMoney")
      return "$" + (num * active.price).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    return (num / active.price).toLocaleString("en-US", { maximumFractionDigits: 8 }) + " " + active.symbol;
  }, [amount, active, mode]);

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="حاسبة العملات الرقمية"
        subtitle="احسب قيمة عملاتك الرقمية بالدولار الأمريكي"
        lastUpdate={lastUpdate}
      />

      <main className="px-4 py-4 space-y-4">
        <RewardGate
          adUnitId={REWARD_AD_IDS.cryptoCalculator}
          title="شاهد إعلاناً لفتح حاسبة العملات الرقمية"
          description="لاستخدام حاسبة العملات الرقمية، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          {loading ? (
            <p className="text-center text-muted-foreground py-8">جاري تحميل الأسعار...</p>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">اختر العملة الرقمية</label>
                <select
                  value={activeId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-card text-foreground px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.symbol}) — ${formatPrice(a.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-secondary/60">
                <button
                  onClick={() => { setMode("toMoney"); setAmount(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toMoney" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  كمية ← دولار
                </button>
                <button
                  onClick={() => { setMode("toQty"); setAmount(""); }}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${mode === "toQty" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  دولار ← كمية
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  {mode === "toMoney" ? `الكمية (${active?.symbol ?? ""})` : "المبلغ ($)"}
                </label>
                <Input
                  type="number"
                  inputMode="decimal"
                  placeholder={mode === "toMoney" ? "أدخل الكمية..." : "أدخل المبلغ بالدولار..."}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-lg py-6 rounded-xl text-center"
                />
              </div>

              {result !== null && (
                <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-6 text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {mode === "toMoney" ? "القيمة بالدولار الأمريكي" : "الكمية التي يمكنك شراءها"}
                  </p>
                  <p className="text-3xl font-bold text-primary">{result}</p>
                  {active && (
                    <p className="text-xs text-muted-foreground">
                      سعر الوحدة: ${formatPrice(active.price)}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {["0.1", "0.5", "1", "10"].map((v) => (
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
                  📢 الأسعار بالدولار الأمريكي وتُحدّث لحظياً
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
