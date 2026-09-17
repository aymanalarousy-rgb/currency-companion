CREATE TABLE public.gold_silver_rates (
  id TEXT PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name TEXT NOT NULL,
  rate NUMERIC(14,3) NOT NULL DEFAULT 0,
  change NUMERIC(6,2) NOT NULL DEFAULT 0,
  icon TEXT NOT NULL DEFAULT '🟨',
  category TEXT NOT NULL DEFAULT 'gold',
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.gold_silver_rates TO anon;
GRANT SELECT ON public.gold_silver_rates TO authenticated;
GRANT ALL ON public.gold_silver_rates TO service_role;

ALTER TABLE public.gold_silver_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view gold and silver rates"
ON public.gold_silver_rates
FOR SELECT
USING (true);

INSERT INTO public.gold_silver_rates (id, name_ar, name, rate, icon, category, sort_order) VALUES
  ('gold_scrap_18', 'ذهب كسر عيار 18', 'Scrap Gold 18K', 959.000, '🟨', 'gold', 1),
  ('gold_scrap_21', 'ذهب كسر عيار 21', 'Scrap Gold 21K', 1118.833, '🟨', 'gold', 2),
  ('gold_scrap_22', 'ذهب كسر عيار 22', 'Scrap Gold 22K', 1172.111, '🟨', 'gold', 3),
  ('gold_cast_18', 'ذهب مسبوك عيار 18', 'Cast Gold 18K', 974.000, '🟨', 'gold', 4),
  ('silver_nadir_999', 'فضة NADIR 999.9', 'NADIR Silver 999.9', 17.600, '⚪️', 'silver', 5),
  ('silver_local_950', 'فضة مسبوك محلي ع.950+', 'Local Cast Silver 950+', 16.950, '⚪️', 'silver', 6);
