import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const TICKERS = [
  { symbol: "NVDA", ticker: "NASDAQ:NVDA" },
  { symbol: "AAPL", ticker: "NASDAQ:AAPL" },
  { symbol: "MSFT", ticker: "NASDAQ:MSFT" },
  { symbol: "GOOGL", ticker: "NASDAQ:GOOGL" },
  { symbol: "AMZN", ticker: "NASDAQ:AMZN" },
  { symbol: "META", ticker: "NASDAQ:META" },
  { symbol: "AVGO", ticker: "NASDAQ:AVGO" },
  { symbol: "TSLA", ticker: "NASDAQ:TSLA" },
  { symbol: "TSM", ticker: "NYSE:TSM" },
  { symbol: "BRK.B", ticker: "NYSE:BRK.B" },
  { symbol: "2222.SR", ticker: "TADAWUL:2222" },
  { symbol: "LLY", ticker: "NYSE:LLY" },
  { symbol: "JPM", ticker: "NYSE:JPM" },
  { symbol: "V", ticker: "NYSE:V" },
  { symbol: "WMT", ticker: "NASDAQ:WMT" },
] as const;

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST" && req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const response = await fetch("https://scanner.tradingview.com/global/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0",
      },
      body: JSON.stringify({
        symbols: {
          tickers: TICKERS.map(({ ticker }) => ticker),
          query: { types: [] },
        },
        columns: ["close", "change", "market_cap_basic", "currency", "update_mode"],
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`Quote provider returned ${response.status}`);
    }

    const payload = await response.json();
    const rows = Array.isArray(payload?.data) ? payload.data : [];
    const rowsByTicker = new Map<string, unknown>(
      rows.map((row: { s?: string }) => [String(row.s), row]),
    );

    const quotes = TICKERS.flatMap(({ symbol, ticker }) => {
      const row = rowsByTicker.get(ticker) as { d?: unknown[] } | undefined;
      const values = row?.d;
      if (!Array.isArray(values)) return [];

      const price = Number(values[0]);
      const change = Number(values[1]);
      const marketCap = Number(values[2]);
      const currency = String(values[3] || "USD");
      if (!Number.isFinite(price) || price <= 0) return [];

      return [{
        symbol,
        price,
        change: Number.isFinite(change) ? change : 0,
        marketCap: Number.isFinite(marketCap) ? marketCap : 0,
        currency,
        delayed: String(values[4] || "").includes("delayed"),
      }];
    });

    if (quotes.length === 0) {
      throw new Error("Quote provider returned no usable prices");
    }

    return jsonResponse({ quotes, fetchedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Failed to fetch stock prices:", error);
    return jsonResponse({ error: "Stock prices are temporarily unavailable" }, 502);
  }
});
