-- TeamLingua 模拟人生小镇 (Town) — districts, plots, public slots, AI usage.
-- Idempotent. Review before applying to production.
-- Player coordinates and street speech bubbles MUST stay on Realtime
-- Presence/Broadcast only — never persist them here (Disk IO).

CREATE TABLE IF NOT EXISTS public.town_districts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_no integer NOT NULL,
  plot_capacity integer NOT NULL DEFAULT 24 CHECK (plot_capacity = 24),
  is_open boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (district_no)
);

ALTER TABLE public.town_districts
  ADD COLUMN IF NOT EXISTS is_open boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.town_plots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id uuid NOT NULL REFERENCES public.town_districts(id) ON DELETE CASCADE,
  plot_no integer NOT NULL CHECK (plot_no BETWEEN 1 AND 24),
  zone text NOT NULL CHECK (zone IN ('bay', 'market', 'forest', 'hill')),
  vip_prime boolean NOT NULL DEFAULT false,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  claimed_at timestamptz,
  house_style text,
  UNIQUE (district_id, plot_no)
);

CREATE UNIQUE INDEX IF NOT EXISTS town_plots_one_home_per_user
  ON public.town_plots (owner_id)
  WHERE owner_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS town_plots_district_idx
  ON public.town_plots (district_id, plot_no);

CREATE INDEX IF NOT EXISTS town_plots_owner_idx
  ON public.town_plots (owner_id);

CREATE TABLE IF NOT EXISTS public.town_public_slots (
  slot_key text PRIMARY KEY,
  name_zh text NOT NULL,
  name_en text NOT NULL,
  zone text NOT NULL DEFAULT 'market',
  enabled boolean NOT NULL DEFAULT true,
  href text,
  sort_no integer NOT NULL DEFAULT 0,
  reserved boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.town_ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  chats integer NOT NULL DEFAULT 0 CHECK (chats >= 0),
  polishes integer NOT NULL DEFAULT 0 CHECK (polishes >= 0),
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS public.town_wallets (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  relocation_vouchers integer NOT NULL DEFAULT 0 CHECK (relocation_vouchers >= 0),
  furniture_cap integer NOT NULL DEFAULT 8,
  vip_items_stored boolean NOT NULL DEFAULT false,
  vip_expired_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.town_inventory (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_key text NOT NULL,
  qty integer NOT NULL DEFAULT 1 CHECK (qty >= 0),
  vip_only boolean NOT NULL DEFAULT false,
  PRIMARY KEY (user_id, item_key)
);

ALTER TABLE public.town_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.town_plots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.town_public_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.town_ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.town_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.town_inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "town districts readable" ON public.town_districts;
CREATE POLICY "town districts readable"
  ON public.town_districts FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "town plots readable" ON public.town_plots;
CREATE POLICY "town plots readable"
  ON public.town_plots FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "town slots readable" ON public.town_public_slots;
CREATE POLICY "town slots readable"
  ON public.town_public_slots FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "town ai usage own" ON public.town_ai_usage;
CREATE POLICY "town ai usage own"
  ON public.town_ai_usage FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "town wallet own" ON public.town_wallets;
CREATE POLICY "town wallet own"
  ON public.town_wallets FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "town inventory own" ON public.town_inventory;
CREATE POLICY "town inventory own"
  ON public.town_inventory FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

INSERT INTO public.town_public_slots (slot_key, name_zh, name_en, zone, enabled, href, sort_no, reserved)
VALUES
  ('cafe', 'Qiqi 语言咖啡馆', 'Qiqi Language Cafe', 'market', true, NULL, 1, false),
  ('shop', '小镇商店', 'Town Shop', 'market', true, NULL, 2, false),
  ('learn', '职业学习中心', 'Career Learning Center', 'market', true, '/interview/', 3, false),
  ('arena', '英语擂台', 'English Arena', 'market', true, '/pk/', 4, false),
  ('park', '宠物公园', 'Pet Park', 'market', true, NULL, 5, false),
  ('reserve_a', '预留空地', 'Reserved Lot', 'market', true, NULL, 6, true),
  ('reserve_b', '预留空地', 'Reserved Lot', 'market', true, NULL, 7, true)
ON CONFLICT (slot_key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.town_zone_for_plot(p_plot_no integer)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_plot_no BETWEEN 1 AND 6 THEN 'bay'
    WHEN p_plot_no BETWEEN 7 AND 12 THEN 'market'
    WHEN p_plot_no BETWEEN 13 AND 18 THEN 'forest'
    ELSE 'hill'
  END;
$$;

CREATE OR REPLACE FUNCTION public.town_is_vip_prime(p_plot_no integer)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_plot_no BETWEEN 1 AND 6 OR p_plot_no BETWEEN 19 AND 24;
$$;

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
  INSERT INTO public.town_districts (district_no, is_open)
  VALUES (v_no, v_no = 1)
  ON CONFLICT (district_no) DO NOTHING;

  SELECT id INTO v_id FROM public.town_districts WHERE district_no = v_no;

  FOR i IN 1..24 LOOP
    INSERT INTO public.town_plots (district_id, plot_no, zone, vip_prime)
    VALUES (v_id, i, public.town_zone_for_plot(i), public.town_is_vip_prime(i))
    ON CONFLICT (district_id, plot_no) DO NOTHING;
  END LOOP;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.town_bootstrap()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_district uuid;
  v_next integer;
  v_plot public.town_plots%ROWTYPE;
BEGIN
  PERFORM public.town_ensure_district(1);
  -- District 1 stays publicly open. Later districts stay closed until an
  -- operator sets town_districts.is_open = true; bootstrap must not undo that.
  UPDATE public.town_districts SET is_open = true WHERE district_no = 1 AND is_open IS DISTINCT FROM true;

  SELECT COALESCE(MAX(district_no), 1) INTO v_next FROM public.town_districts WHERE is_open;

  IF v_uid IS NOT NULL THEN
    INSERT INTO public.town_wallets (user_id) VALUES (v_uid)
    ON CONFLICT (user_id) DO NOTHING;
    SELECT * INTO v_plot FROM public.town_plots WHERE owner_id = v_uid LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'districts', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'district_no', district_no, 'is_open', is_open) ORDER BY district_no), '[]'::jsonb) FROM public.town_districts WHERE is_open),
    'slots', (SELECT COALESCE(jsonb_agg(to_jsonb(s) ORDER BY sort_no), '[]'::jsonb) FROM public.town_public_slots s),
    'my_plot', CASE WHEN v_plot.id IS NULL THEN NULL ELSE to_jsonb(v_plot) END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.town_list_plots(p_district_no integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_id uuid;
BEGIN
  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN '[]'::jsonb;
  END IF;
  RETURN (
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'id', p.id,
      'plot_no', p.plot_no,
      'zone', p.zone,
      'vip_prime', p.vip_prime,
      'owner_id', p.owner_id,
      'house_style', p.house_style
    ) ORDER BY p.plot_no), '[]'::jsonb)
    FROM public.town_plots p
    WHERE p.district_id = v_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.town_claim_plot(p_district_no integer, p_plot_no integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_id uuid;
  v_member boolean := false;
  v_row public.town_plots%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  IF EXISTS (SELECT 1 FROM public.town_plots WHERE owner_id = v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_has_plot');
  END IF;

  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'district_closed');
  END IF;
  SELECT COALESCE(public.is_member(), false) INTO v_member;

  IF public.town_is_vip_prime(p_plot_no) AND NOT v_member THEN
    RETURN jsonb_build_object('ok', false, 'error', 'vip_required');
  END IF;

  UPDATE public.town_plots
     SET owner_id = v_uid, claimed_at = now()
   WHERE district_id = v_id
     AND plot_no = p_plot_no
     AND owner_id IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
  END IF;

  RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
END;
$$;

CREATE OR REPLACE FUNCTION public.town_auto_claim()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_no integer;
  v_plot integer;
  v_id uuid;
  v_row public.town_plots%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  IF EXISTS (SELECT 1 FROM public.town_plots WHERE owner_id = v_uid) THEN
    SELECT * INTO v_row FROM public.town_plots WHERE owner_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;

  FOR v_no IN SELECT district_no FROM public.town_districts WHERE is_open ORDER BY district_no LOOP
    v_id := public.town_ensure_district(v_no);
    SELECT p.plot_no INTO v_plot
      FROM public.town_plots p
     WHERE p.district_id = v_id
       AND p.owner_id IS NULL
       AND (v_member OR NOT p.vip_prime)
     ORDER BY
       CASE WHEN EXISTS (
         SELECT 1 FROM public.town_plots n
          WHERE n.district_id = p.district_id
            AND n.owner_id IS NOT NULL
            AND abs(n.plot_no - p.plot_no) = 1
       ) THEN 0 ELSE 1 END,
       p.plot_no
     LIMIT 1;
    IF v_plot IS NOT NULL THEN
      RETURN public.town_claim_plot(v_no, v_plot);
    END IF;
  END LOOP;

  RETURN jsonb_build_object('ok', false, 'error', 'district_full');
END;
$$;

CREATE OR REPLACE FUNCTION public.town_move_plot(p_district_no integer, p_plot_no integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_old public.town_plots%ROWTYPE;
  v_id uuid;
  v_row public.town_plots%ROWTYPE;
  v_vouchers integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;

  SELECT * INTO v_old FROM public.town_plots WHERE owner_id = v_uid;
  IF v_old.id IS NULL THEN
    RETURN public.town_claim_plot(p_district_no, p_plot_no);
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;
  IF public.town_is_vip_prime(p_plot_no) AND NOT v_member THEN
    RETURN jsonb_build_object('ok', false, 'error', 'vip_required');
  END IF;

  IF NOT v_member THEN
    SELECT relocation_vouchers INTO v_vouchers FROM public.town_wallets WHERE user_id = v_uid;
    IF COALESCE(v_vouchers, 0) < 1 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'need_voucher');
    END IF;
  END IF;

  v_id := public.town_ensure_district(GREATEST(1, COALESCE(p_district_no, 1)));
  IF NOT EXISTS (SELECT 1 FROM public.town_districts WHERE id = v_id AND is_open) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'district_closed');
  END IF;

  UPDATE public.town_plots
     SET owner_id = v_uid, claimed_at = now(), house_style = v_old.house_style
   WHERE district_id = v_id AND plot_no = p_plot_no AND owner_id IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
  END IF;

  UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_old.id;

  IF NOT v_member THEN
    UPDATE public.town_wallets
       SET relocation_vouchers = relocation_vouchers - 1, updated_at = now()
     WHERE user_id = v_uid;
  END IF;

  RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
EXCEPTION
  WHEN unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
END;
$$;

CREATE OR REPLACE FUNCTION public.town_buy(p_item text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_price integer;
  v_points integer;
  v_member boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;

  v_price := CASE p_item
    WHEN 'voucher' THEN 80
    WHEN 'seeds' THEN 20
    WHEN 'furniture' THEN 40
    WHEN 'vip_pack' THEN 120
    ELSE NULL
  END;
  IF v_price IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unknown_item');
  END IF;

  SELECT COALESCE(public.is_member(), false) INTO v_member;
  IF p_item = 'vip_pack' AND NOT v_member THEN
    RETURN jsonb_build_object('ok', false, 'error', 'vip_required');
  END IF;

  SELECT points INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF COALESCE(v_points, 0) < v_price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points');
  END IF;

  UPDATE public.profiles SET points = points - v_price WHERE id = v_uid;
  INSERT INTO public.town_wallets (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;

  IF p_item = 'voucher' THEN
    UPDATE public.town_wallets SET relocation_vouchers = relocation_vouchers + 1, updated_at = now() WHERE user_id = v_uid;
  ELSE
    INSERT INTO public.town_inventory (user_id, item_key, qty, vip_only)
    VALUES (v_uid, p_item, 1, p_item = 'vip_pack')
    ON CONFLICT (user_id, item_key) DO UPDATE SET qty = public.town_inventory.qty + 1;
  END IF;

  RETURN jsonb_build_object('ok', true, 'points', v_points - v_price, 'item', p_item);
END;
$$;

CREATE OR REPLACE FUNCTION public.town_ai_use(p_kind text DEFAULT 'chat')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := (now() AT TIME ZONE 'Pacific/Auckland')::date;
  v_member boolean := false;
  v_chats integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', true, 'guest', true, 'left', 2);
  END IF;
  SELECT COALESCE(public.is_member(), false) INTO v_member;
  INSERT INTO public.town_ai_usage (user_id, day) VALUES (v_uid, v_day)
  ON CONFLICT (user_id, day) DO NOTHING;
  SELECT chats INTO v_chats FROM public.town_ai_usage WHERE user_id = v_uid AND day = v_day;
  IF p_kind = 'chat' AND NOT v_member AND v_chats >= 2 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit', 'left', 0);
  END IF;
  IF p_kind = 'chat' THEN
    UPDATE public.town_ai_usage SET chats = chats + 1 WHERE user_id = v_uid AND day = v_day;
  ELSE
    UPDATE public.town_ai_usage SET polishes = polishes + 1 WHERE user_id = v_uid AND day = v_day;
  END IF;
  RETURN jsonb_build_object('ok', true, 'member', v_member, 'left', CASE WHEN v_member THEN 99 ELSE GREATEST(0, 2 - v_chats - CASE WHEN p_kind = 'chat' THEN 1 ELSE 0 END) END);
END;
$$;

CREATE OR REPLACE FUNCTION public.town_vip_grace()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_member boolean := false;
  v_wallet public.town_wallets%ROWTYPE;
  v_plot public.town_plots%ROWTYPE;
  v_std integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  SELECT COALESCE(public.is_member(), false) INTO v_member;
  INSERT INTO public.town_wallets (user_id) VALUES (v_uid) ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO v_wallet FROM public.town_wallets WHERE user_id = v_uid;
  SELECT * INTO v_plot FROM public.town_plots WHERE owner_id = v_uid;

  IF v_member THEN
    UPDATE public.town_wallets
       SET vip_expired_at = NULL, vip_items_stored = false, furniture_cap = 16, updated_at = now()
     WHERE user_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'member', true, 'grace', false);
  END IF;

  IF v_wallet.vip_expired_at IS NULL THEN
    UPDATE public.town_wallets SET vip_expired_at = now(), updated_at = now() WHERE user_id = v_uid;
    RETURN jsonb_build_object('ok', true, 'member', false, 'grace', true, 'days_left', 7);
  END IF;

  IF v_wallet.vip_expired_at > now() - interval '7 days' THEN
    RETURN jsonb_build_object('ok', true, 'member', false, 'grace', true,
      'days_left', GREATEST(0, 7 - FLOOR(EXTRACT(EPOCH FROM (now() - v_wallet.vip_expired_at)) / 86400)));
  END IF;

  -- After grace: keep decorations, move VIP prime lot to a standard lot, store VIP items.
  IF v_plot.id IS NOT NULL AND v_plot.vip_prime THEN
    SELECT plot_no INTO v_std
      FROM public.town_plots
     WHERE district_id = v_plot.district_id AND owner_id IS NULL AND NOT vip_prime
     ORDER BY plot_no LIMIT 1;
    IF v_std IS NOT NULL THEN
      UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_plot.id;
      UPDATE public.town_plots SET owner_id = v_uid, claimed_at = now(), house_style = v_plot.house_style
       WHERE district_id = v_plot.district_id AND plot_no = v_std;
    END IF;
  END IF;

  UPDATE public.town_wallets
     SET vip_items_stored = true, furniture_cap = 8, updated_at = now()
   WHERE user_id = v_uid;

  RETURN jsonb_build_object('ok', true, 'member', false, 'grace', false, 'relocated', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.town_bootstrap() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.town_list_plots(integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.town_claim_plot(integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_auto_claim() TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_move_plot(integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_buy(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_ai_use(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.town_vip_grace() TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_ensure_district(integer) TO anon, authenticated;

SELECT public.town_ensure_district(1);
UPDATE public.town_districts SET is_open = true WHERE district_no = 1;
UPDATE public.town_districts SET is_open = false WHERE district_no <> 1;
