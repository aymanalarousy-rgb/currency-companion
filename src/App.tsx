import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import { LocalMarket } from "./pages/LocalMarket";
import { Admin } from "./pages/Admin";
import { Calculator } from "./pages/Calculator";
import { Stocks } from "./pages/Stocks";
import { Crypto } from "./pages/Crypto";
import { CryptoCalculator } from "./pages/CryptoCalculator";
import { StockCalculator } from "./pages/StockCalculator";
import { GoldSilver } from "./pages/GoldSilver";
import { GoldCalculator } from "./pages/GoldCalculator";
import { GlobalCalculator } from "./pages/GlobalCalculator";
import NotFound from "./pages/NotFound";
import { PrivacyPolicy } from "./pages/PrivacyPolicy";
import { useAdMobInit, useAdMobPageTracker } from "./hooks/useAdMob";
import { RateUsPopup } from "./components/RateUsPopup";

const queryClient = new QueryClient();

const AdMobManager = () => {
  useAdMobInit();
  useAdMobPageTracker();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AdMobManager />
        <RateUsPopup />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/local" element={<LocalMarket />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/gold" element={<GoldSilver />} />
          <Route path="/gold-calculator" element={<GoldCalculator />} />
          <Route path="/global-calculator" element={<GlobalCalculator />} />
          <Route path="/stocks" element={<Stocks />} />
          <Route path="/crypto" element={<Crypto />} />
          <Route path="/crypto-calculator" element={<CryptoCalculator />} />
          <Route path="/stocks-calculator" element={<StockCalculator />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
