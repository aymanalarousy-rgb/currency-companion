import { Header } from "@/components/Header";
import { GlobalCurrencyCard } from "@/components/GlobalCurrencyCard";
import { BottomNavigation } from "@/components/BottomNavigation";
import { useAdMobBanner } from "@/hooks/useAdMob";
import { useGlobalRates } from "@/hooks/useGlobalRates";
import { Link } from "react-router-dom";
import { Calculator } from "lucide-react";

export const GlobalRates = () => {
  const { rates, isLoading, error, lastUpdate, refresh } = useGlobalRates();

  useAdMobBanner('bottom', 1);

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header
        title="الأسعار العالمية"
        subtitle="أسعار العملات الرئيسية مقابل الدولار"
        onRefresh={refresh}
        isRefreshing={isLoading}
        lastUpdate={lastUpdate}
      />


      <main className="px-4 py-4">
        <Link
          to="/global-calculator"
          className="flex items-center justify-center gap-2 w-full py-3 mb-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm"
        >
          <Calculator className="w-4 h-4" />
          حاسبة الأسعار العالمية
        </Link>

        {error && (
          <div className="text-center py-4 mb-4 bg-destructive/10 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          {rates.slice(0, 3).map((currency, index) => (
            <GlobalCurrencyCard
              key={currency.code}
              currency={currency}
              index={index}
              isLoading={isLoading}
            />
          ))}
        </div>

        <div className="space-y-3">
          {rates.slice(3).map((currency, index) => (
            <GlobalCurrencyCard
              key={currency.code}
              currency={currency}
              index={index + 3}
              isLoading={isLoading}
            />
          ))}
        </div>

        <div className="mt-6 p-4 rounded-lg bg-secondary/50 border border-border">
          <p className="text-xs text-muted-foreground text-center">
            💡 الأسعار تُحدث تلقائياً من مصادر عالمية موثوقة
          </p>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
};
