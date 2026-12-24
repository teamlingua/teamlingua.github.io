-- TeamLingua Town: Expand district capacity from 24 plots to 30 plots
-- Adds Forest Creek north cluster plots #25-#30 to match Mia's 30-plot Town frontend.
-- Idempotent. Preserves all existing districts and plot owners (#1-#24).
-- DO NOT APPLY without Aaron's confirmation (Tier B/schema change).

-- 1. Expand town_districts.plot_capacity constraint & default from 24 to 30
DO $$
DECLARE
  v_con text;
BEGIN
  FOR v_con IN
    SELECT c.conname
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE n.nspname = 'public'
       AND t.relname = 'town_districts'
       AND c.contype = 'c'
       AND pg_get_constraintdef(c.oid) ILIKE '%plot_capacity%'
  LOOP
    EXECUTE format('ALTER TABLE public.town_districts DROP CONSTRAINT %I', v_con);
  END LOOP;
END;
$$;

ALTER TABLE public.town_districts
  ALTER COLUMN plot_capacity SET DEFAULT 30;

UPDATE public.town_districts
   SET plot_capacity = 30
 WHERE plot_capacity IS DISTINCT FROM 30;

ALTER TABLE public.town_districts
  ADD CONSTRAINT town_districts_plot_capacity_check CHECK (plot_capacity = 30);

-- 2. Expand town_plots.plot_no constraint from 1..24 to 1..30
DO $$
DECLARE
  v_con text;
BEGIN
  FOR v_con IN
    SELECT c.conname
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE n.nspname = 'public'
       AND t.relname = 'town_plots'
       AND c.contype = 'c'
       AND pg_get_constraintdef(c.oid) ILIKE '%plot_no%'
  LOOP
    EXECUTE format('ALTER TABLE public.town_plots DROP CONSTRAINT %I', v_con);
  END LOOP;
END;
$$;

ALTER TABLE public.town_plots
  ADD CONSTRAINT town_plots_plot_no_check CHECK (plot_no BETWEEN 1 AND 30);

-- 3. Update zone mapping: #25-#30 belong to forest (north cluster)
CREATE OR REPLACE FUNCTION public.town_zone_for_plot(p_plot_no integer)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_plot_no BETWEEN 1 AND 6 THEN 'bay'
    WHEN p_plot_no BETWEEN 7 AND 12 THEN 'market'
    WHEN p_plot_no BETWEEN 13 AND 18 OR p_plot_no BETWEEN 25 AND 30 THEN 'forest'
    WHEN p_plot_no BETWEEN 19 AND 24 THEN 'hill'
    ELSE 'forest'
  END;
$$;

-- 4. Keep scarce VIP estates (#1, #2, #23, #24)
CREATE OR REPLACE FUNCTION public.town_is_vip_prime(p_plot_no integer)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_plot_no IN (1, 2, 23, 24);
$$;

-- 5. Update town_ensure_district to seed plots 1..30 idempotently
CREATE OR REPLACE FUNCTION public.town_ensure_district(p_district_no integer DEFAULT 1)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_id uuid;
  v_no integer := GREATEST(1, COALESCE(p_district_no, 1));
  i integer;
BEGIN
  INSERT INTO public.town_districts (district_no, plot_capacity, is_open)
  VALUES (v_no, 30, v_no = 1)
  ON CONFLICT (district_no) DO NOTHING;

  SELECT id INTO v_id FROM public.town_districts WHERE district_no = v_no;

  FOR i IN 1..30 LOOP
    INSERT INTO public.town_plots (district_id, plot_no, zone, vip_prime)
    VALUES (v_id, i, public.town_zone_for_plot(i), public.town_is_vip_prime(i))
    ON CONFLICT (district_id, plot_no) DO UPDATE
      SET zone = EXCLUDED.zone,
          vip_prime = EXCLUDED.vip_prime;
  END LOOP;

  RETURN v_id;
END;
$$;

-- 6. Seed plots #25-#30 for all existing districts without disturbing existing owners
DO $$
DECLARE
  v_no integer;
BEGIN
  FOR v_no IN SELECT district_no FROM public.town_districts ORDER BY district_no LOOP
    PERFORM public.town_ensure_district(v_no);
  END LOOP;
END;
$$;
