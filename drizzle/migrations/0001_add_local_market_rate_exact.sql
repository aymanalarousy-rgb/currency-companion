ALTER TABLE public.local_market_rates ADD COLUMN IF NOT EXISTS rate_exact numeric(10,3);
UPDATE public.local_market_rates SET rate_exact = rate WHERE rate_exact IS NULL;