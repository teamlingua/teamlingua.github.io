-- TeamLingua Town follow-up: scarce VIP estates, reliable move, cafe rewards.
-- Idempotent. Preserves existing plot owners.

CREATE OR REPLACE FUNCTION public.town_is_vip_prime(p_plot_no integer)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_plot_no IN (1, 2, 23, 24);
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
    ON CONFLICT (district_id, plot_no) DO UPDATE
      SET zone = EXCLUDED.zone,
          vip_prime = EXCLUDED.vip_prime;
  END LOOP;

  RETURN v_id;
END;
$$;

UPDATE public.town_plots
   SET vip_prime = public.town_is_vip_prime(plot_no),
       zone = public.town_zone_for_plot(plot_no);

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
      'owner_name', COALESCE(pr.display_name, pr.username),
      'house_style', p.house_style
    ) ORDER BY p.plot_no), '[]'::jsonb)
    FROM public.town_plots p
    LEFT JOIN public.profiles pr ON pr.id = p.owner_id
    WHERE p.district_id = v_id
  );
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

  IF v_old.plot_no = p_plot_no AND EXISTS (
    SELECT 1 FROM public.town_districts d
    WHERE d.id = v_old.district_id AND d.district_no = GREATEST(1, COALESCE(p_district_no, 1))
  ) THEN
    RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_old), 'unchanged', true);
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

  -- Unique home index requires releasing the old lot before claiming the new one.
  UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_old.id;

  UPDATE public.town_plots
     SET owner_id = v_uid, claimed_at = now(), house_style = v_old.house_style
   WHERE district_id = v_id AND plot_no = p_plot_no AND owner_id IS NULL
  RETURNING * INTO v_row;

  IF v_row.id IS NULL THEN
    UPDATE public.town_plots
       SET owner_id = v_uid, claimed_at = v_old.claimed_at, house_style = v_old.house_style
     WHERE id = v_old.id;
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
  END IF;

  IF NOT v_member THEN
    UPDATE public.town_wallets
       SET relocation_vouchers = relocation_vouchers - 1, updated_at = now()
     WHERE user_id = v_uid;
  END IF;

  RETURN jsonb_build_object('ok', true, 'plot', to_jsonb(v_row));
EXCEPTION
  WHEN unique_violation THEN
    UPDATE public.town_plots
       SET owner_id = v_uid, claimed_at = COALESCE(v_old.claimed_at, now()), house_style = v_old.house_style
     WHERE id = v_old.id AND owner_id IS NULL;
    RETURN jsonb_build_object('ok', false, 'error', 'plot_taken');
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

  IF v_plot.id IS NOT NULL AND v_plot.vip_prime THEN
    SELECT plot_no INTO v_std
      FROM public.town_plots
     WHERE district_id = v_plot.district_id AND owner_id IS NULL AND NOT vip_prime
     ORDER BY plot_no LIMIT 1;
    IF v_std IS NOT NULL THEN
      UPDATE public.town_plots SET owner_id = NULL, claimed_at = NULL WHERE id = v_plot.id;
      UPDATE public.town_plots SET owner_id = v_uid, claimed_at = now(), house_style = v_plot.house_style
       WHERE district_id = v_plot.district_id AND plot_no = v_std AND owner_id IS NULL;
    END IF;
  END IF;

  UPDATE public.town_wallets
     SET vip_items_stored = true, furniture_cap = 8, updated_at = now()
   WHERE user_id = v_uid;

  RETURN jsonb_build_object('ok', true, 'member', false, 'grace', false, 'relocated', true);
END;
$$;

ALTER TABLE public.daily_task_progress
  ADD COLUMN IF NOT EXISTS town_done_at timestamptz;

CREATE TABLE IF NOT EXISTS public.town_cafe_rewards (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  sessions integer NOT NULL DEFAULT 0 CHECK (sessions >= 0),
  coins integer NOT NULL DEFAULT 0 CHECK (coins >= 0),
  seeds integer NOT NULL DEFAULT 0 CHECK (seeds >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

ALTER TABLE public.town_cafe_rewards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "town cafe rewards own" ON public.town_cafe_rewards;
CREATE POLICY "town cafe rewards own"
  ON public.town_cafe_rewards FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION private.daily_tasks_eval(p_uid uuid, p_day date)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_prog public.daily_task_progress;
  v_main boolean := false;
  v_farm boolean := false;
  v_pet boolean := false;
  v_wrong boolean := false;
  v_town boolean := false;
  v_unmastered_wrong integer := 0;
  v_claimed boolean := false;
  v_missing text[] := ARRAY[]::text[];
BEGIN
  SELECT * INTO v_prog
  FROM public.daily_task_progress
  WHERE user_id = p_uid AND day = p_day;

  v_main := (v_prog.main_done_at IS NOT NULL);

  v_farm := (v_prog.farm_done_at IS NOT NULL)
    OR EXISTS (
      SELECT 1
      FROM public.farm_plots fp
      WHERE fp.owner_id = p_uid
        AND (
          (fp.planted_at IS NOT NULL AND (fp.planted_at AT TIME ZONE 'Pacific/Auckland')::date = p_day)
          OR (fp.watered_at IS NOT NULL AND (fp.watered_at AT TIME ZONE 'Pacific/Auckland')::date = p_day)
        )
    );

  v_pet := (v_prog.pet_done_at IS NOT NULL)
    OR EXISTS (
      SELECT 1
      FROM public.partner_pets pp
      JOIN public.partner_relations pr ON pr.id = pp.relation_id
      WHERE pr.ended_at IS NULL
        AND ((pr.user_lo = p_uid AND pp.lo_fed_date = p_day)
          OR (pr.user_hi = p_uid AND pp.hi_fed_date = p_day))
    );

  SELECT count(*) INTO v_unmastered_wrong
  FROM public.wrong_answers wa
  WHERE wa.user_id = p_uid AND COALESCE(wa.mastered, false) = false;

  IF v_unmastered_wrong = 0 THEN
    v_wrong := true;
  ELSE
    v_wrong := EXISTS (
      SELECT 1 FROM private.daily_wrong_review_log l
      WHERE l.user_id = p_uid AND l.day = p_day
    ) OR EXISTS (
      SELECT 1
      FROM public.daily_question_answers dqa
      WHERE dqa.user_id = p_uid
        AND dqa.day = p_day
        AND dqa.question_id LIKE 'review:%'
    );
  END IF;

  v_town := (v_prog.town_done_at IS NOT NULL)
    OR EXISTS (
      SELECT 1 FROM public.town_cafe_rewards r
      WHERE r.user_id = p_uid AND r.day = p_day AND r.sessions > 0
    );

  IF NOT v_main THEN v_missing := array_append(v_missing, 'main'); END IF;
  IF NOT v_farm THEN v_missing := array_append(v_missing, 'farm'); END IF;
  IF NOT v_pet THEN v_missing := array_append(v_missing, 'pet'); END IF;
  IF NOT v_wrong THEN v_missing := array_append(v_missing, 'wrong'); END IF;

  v_claimed := EXISTS (
    SELECT 1 FROM public.daily_task_bonus_claims c
    WHERE c.user_id = p_uid AND c.day = p_day
  );

  RETURN jsonb_build_object(
    'day', p_day,
    'main', v_main,
    'farm', v_farm,
    'pet', v_pet,
    'wrong', v_wrong,
    'town', v_town,
    'unmastered_wrong', v_unmastered_wrong,
    'all_done', (v_main AND v_farm AND v_pet AND v_wrong),
    'missing', to_jsonb(v_missing),
    'claimed', v_claimed
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_complete_cafe_practice()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := (now() AT TIME ZONE 'Pacific/Auckland')::date;
  v_row public.town_cafe_rewards%ROWTYPE;
  v_awarded integer := 0;
  v_seeds integer := 0;
  v_points integer := 0;
  v_seed_total integer := 0;
  v_cap integer := 3;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;

  INSERT INTO public.town_cafe_rewards (user_id, day)
  VALUES (v_uid, v_day)
  ON CONFLICT (user_id, day) DO NOTHING;

  SELECT * INTO v_row FROM public.town_cafe_rewards WHERE user_id = v_uid AND day = v_day FOR UPDATE;

  INSERT INTO public.daily_task_progress (user_id, day, town_done_at, updated_at)
  VALUES (v_uid, v_day, now(), now())
  ON CONFLICT (user_id, day) DO UPDATE
    SET town_done_at = COALESCE(public.daily_task_progress.town_done_at, EXCLUDED.town_done_at),
        updated_at = now();

  IF v_row.sessions >= v_cap THEN
    SELECT points INTO v_points FROM public.profiles WHERE id = v_uid;
    SELECT COALESCE(seeds, 0) INTO v_seed_total FROM public.farm_profiles WHERE user_id = v_uid;
    RETURN jsonb_build_object(
      'ok', true, 'already_capped', true, 'coins_awarded', 0, 'seeds_awarded', 0,
      'points', COALESCE(v_points, 0), 'seeds', COALESCE(v_seed_total, 0),
      'sessions', v_row.sessions, 'sessions_left', 0, 'town_done', true
    );
  END IF;

  v_awarded := private.award_points(v_uid, 15, 'town_cafe_practice', NULL);

  INSERT INTO public.farm_profiles (user_id) VALUES (v_uid)
  ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.farm_profiles
     SET seeds = COALESCE(seeds, 0) + 1, updated_at = now()
   WHERE user_id = v_uid
  RETURNING seeds INTO v_seed_total;
  v_seeds := 1;

  UPDATE public.town_cafe_rewards
     SET sessions = sessions + 1,
         coins = coins + COALESCE(v_awarded, 0),
         seeds = seeds + v_seeds,
         updated_at = now()
   WHERE user_id = v_uid AND day = v_day
  RETURNING * INTO v_row;

  SELECT points INTO v_points FROM public.profiles WHERE id = v_uid;

  RETURN jsonb_build_object(
    'ok', true,
    'already_capped', false,
    'coins_awarded', COALESCE(v_awarded, 0),
    'seeds_awarded', v_seeds,
    'points', COALESCE(v_points, 0),
    'seeds', COALESCE(v_seed_total, 0),
    'sessions', v_row.sessions,
    'sessions_left', GREATEST(0, v_cap - v_row.sessions),
    'town_done', true
  );
END;
$$;

REVOKE ALL ON FUNCTION public.town_complete_cafe_practice() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.town_complete_cafe_practice() TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_list_plots(integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.town_move_plot(integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_vip_grace() TO authenticated;
GRANT EXECUTE ON FUNCTION public.town_ensure_district(integer) TO anon, authenticated;

SELECT public.town_ensure_district(1);
