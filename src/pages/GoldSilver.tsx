import { Header } from "@/components/Header";
import { BottomNavigation } from "@/components/BottomNavigation";
import { SectionDivider } from "@/components/SectionDivider";
import { RewardGate } from "@/components/RewardGate";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { REWARD_AD_IDS } from "@/services/admob";
import { useGoldSilverRates, MetalRate } from "@/hooks/useGoldSilverRates";
import { TrendingUp, TrendingDown, Minus, Calculator as CalculatorIcon } from "lucide-react";
import { Link } from "react-router-dom";

const formatLyd = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

const MetalCard = ({ item, index }: { item: MetalRate; index: number }) => {
  const isPositive = item.change > 0;
  const isNegative = item.change < 0;

  return (
    <div
      className="gradient-card rounded-lg p-4 shadow-card animate-slide-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl">{item.icon}</span>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate">{item.nameAr}</h3>
            <p className="text-xs text-muted-foreground truncate">{item.name}</p>
          </div>
        </div>
        <div className="text-left shrink-0">
          <div className="flex items-center gap-2 justify-end">
            <span className="text-lg font-bold text-foreground">{formatLyd(item.rate)}</span>
            <span className="text-xs text-muted-foreground">د.ل</span>
          </div>
          <div
            className={`flex items-center gap-1 justify-end mt-1 ${
              isPositive ? "text-success" : isNegative ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                isPositive ? "bg-success/10" : isNegative ? "bg-destructive/10" : "bg-muted"
              }`}
            >
              {isPositive && "+"}
              {item.change.toFixed(2)}%
            </span>
            {isPositive && <TrendingUp className="w-4 h-4" />}
            {isNegative && <TrendingDown className="w-4 h-4" />}
            {!isPositive && !isNegative && <Minus className="w-4 h-4" />}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GoldSilver = () => {
  useAdMobBanner("bottom", 1);
  const { gold, silver, lastUpdate, loading, error } = useGoldSilverRates();

  return (
    <div className="min-h-screen bg-background pb-24" dir="rtl">
      <Header
        title="الذهب والفضة"
        subtitle="أسعار الجرام في ليبيا"
        lastUpdate={lastUpdate}
      />

      <main className="px-4 py-4 space-y-3">
        <Link
          to="/gold-calculator"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary/10 text-primary font-semibold text-sm hover:bg-primary/20 transition-colors"
        >
          <CalculatorIcon className="w-4 h-4" />
          حاسبة الذهب والفضة
        </Link>

        <RewardGate
          adUnitId={REWARD_AD_IDS.goldSilver}
          title="شاهد إعلاناً لفتح قسم الذهب والفضة"
          description="لعرض أسعار الذهب والفضة، يرجى مشاهدة إعلان قصير. شكراً لدعمك للتطبيق."
        >
          {loading ? (
            <p className="text-center text-muted-foreground py-8">جاري تحميل الأسعار...</p>
          ) : (
            <>
              {error && (
                <div className="text-center py-4 mb-2 bg-destructive/10 rounded-lg">
                  <p className="text-destructive text-sm">{error}</p>
                </div>
              )}

              {gold.length > 0 && (
                <>
                  <SectionDivider title="الذهب (جرام)" icon="🟨" />
                  <div className="space-y-3">
                    {gold.map((item, i) => (
                      <MetalCard key={item.id} item={item} index={i} />
                    ))}
                  </div>
                </>
              )}

              {silver.length > 0 && (
                <>
                  <SectionDivider title="الفضة (جرام)" icon="⚪️" />
                  <div className="space-y-3">
                    {silver.map((item, i) => (
                      <MetalCard key={item.id} item={item} index={i + gold.length} />
                    ))}
                  </div>
                </>
              )}

              <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                <p className="text-xs text-muted-foreground text-center">
                  📢 أسعار الذهب والفضة للجرام بالدينار الليبي وتُحدّث يومياً
                </p>
              </div>
            </>
          )}
        </RewardGate>
      </main>

      <BottomNavigation />
    </div>
  );
};
