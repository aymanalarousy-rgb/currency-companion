import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { useStockRates } from "@/hooks/useStockRates";
import { formatMarketCap, formatStockPrice } from "@/lib/format";
import { RefreshCw, TrendingDown, TrendingUp, Calculator as CalculatorIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const Stocks = () => {
  useAdMobBanner("bottom", 2);
  const { stocks, source, lastUpdate, loading, refreshing, delayed, refresh } = useStockRates();

  const statusMessage = loading
    ? "جاري تحديث أسعار السوق..."
    : source === "live"
      ? `TradingView • آخر أسعار الجلسة العادية${delayed ? " (قد تتأخر)" : ""}${lastUpdate ? ` • آخر جلب: ${lastUpdate}` : ""}`
      : source === "cache"
        ? `تعذر التحديث الآن؛ تظهر آخر أسعار محفوظة${lastUpdate ? ` من ${lastUpdate}` : ""}`
        : "تعذر تحميل أسعار الأسهم؛ لا توجد أسعار محفوظة. حاول التحديث مجدداً.";

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="أسهم أكبر الشركات"
        subtitle="أسعار السوق والقيمة السوقية لأكبر الشركات"
      />

      <main className="px-4 py-4 space-y-3">
        <Link
          to="/stocks-calculator"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors"
        >
          <CalculatorIcon className="w-4 h-4" />
          حاسبة الأسهم
        </Link>

        <RewardGate
          adUnitId={REWARD_AD_IDS.stocks}
          title="شاهد إعلاناً لفتح قسم الأسهم"
          description="لعرض أسهم أكبر الشركات في العالم، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          <>
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
              <p className="text-xs text-muted-foreground leading-5">{statusMessage}</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={refresh}
                disabled={refreshing || loading}
                aria-label="تحديث أسعار الأسهم"
                className="shrink-0 p-2 rounded-lg bg-primary/10 text-primary disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              </Button>
            </div>

            {stocks.map((s, index) => {
              const isPositive = s.change > 0;
              return (
                <div
                  key={s.symbol}
                  className="gradient-card rounded-lg p-4 shadow-card"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl">{s.logo}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{s.nameAr}</p>
                        <p className="text-xs text-muted-foreground">{s.symbol}</p>
                      </div>
                    </div>
                    <div className="text-left shrink-0">
                      <p className="font-bold text-foreground">{formatStockPrice(s.price, s.currency)}</p>
                      <p
                        className={`text-xs flex items-center gap-1 justify-end ${
                          isPositive ? "text-success" : "text-destructive"
                        }`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {Math.abs(s.change).toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">القيمة السوقية</span>
                    <span className="text-xs font-medium text-foreground">
                      {formatMarketCap(s.marketCap, s.currency)}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="p-4 rounded-lg bg-secondary/50 border border-border">
              <p className="text-xs text-muted-foreground text-center">
                📢 الأسعار للاسترشاد وقد تتأخر عن التداول الفوري
              </p>
            </div>
          </>
        </RewardGate>
      </main>

      <BottomNavigation />
    </div>
  );
};
