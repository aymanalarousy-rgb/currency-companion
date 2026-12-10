# Architecture rules

- Lovable Cloud is primary for local market and gold/silver rates; Firebase remains the emergency fallback.
- Local market display uses ordered canonical documents sorted numerically; ignore unordered legacy aliases to keep the eight-rate display without duplicates or mixed-type sorting errors.
- Update Firestore documents with field masks to preserve labels, categories, ordering, and other display metadata when changing prices.
- Stock quotes come from the `fetch-stock-prices` Lovable Cloud function and are cached on the device; the stock list and calculator share `useStockRates` so prices stay consistent.
- Stock metadata must not contain prices; validate provider quotes with `selectStockQuotes`, never fill missing quotes with fixed values, and use the versioned validated cache for outages.
- Local market prices are supplied to the thousandth, so the exact value is stored in `local_market_rates.rate_exact` and read first; the legacy `rate` column is numeric(10,2) and rounds.
