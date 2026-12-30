-- t254b: overnight crops earn about the same profit as one normal harvest.
-- Existing profits: strawberry 10, tomato 14, carrot 13, blueberry 19, sunflower 12, pumpkin 16.
-- Nightpea 35 - 20 = 15; moonmelon 45 - 30 = 15.
-- Sales and neighbour orders read these functions, so already planted crops use the new prices.

CREATE TABLE private.town_yard_free_seeds (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  qty integer NOT NULL DEFAULT 0 CHECK (qty >= 0)
);
ALTER TABLE private.town_yard_free_seeds ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_yard_free_seeds FROM PUBLIC, anon, authenticated;

INSERT INTO private.town_yard_free_seeds (user_id, qty)
SELECT user_id, count(*)::integer
  FROM private.town_yard_streak_rewards
 WHERE milestone = 3 AND kind = 'seedpack'
 GROUP BY user_id;

CREATE OR REPLACE FUNCTION private.town_yard_seed_spec(p_seed_key text, OUT price integer, OUT sell integer, OUT yield_qty integer, OUT grow_sec integer)
 RETURNS record
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
BEGIN
  CASE p_seed_key
    WHEN 'strawberry' THEN price := 8;  sell := 6;  yield_qty := 3; grow_sec := 30;
    WHEN 'tomato'     THEN price := 10; sell := 8;  yield_qty := 3; grow_sec := 60;
    WHEN 'carrot'     THEN price := 7;  sell := 5;  yield_qty := 4; grow_sec := 45;
    WHEN 'blueberry'  THEN price := 14; sell := 11; yield_qty := 3; grow_sec := 90;
    WHEN 'sunflower'  THEN price := 12; sell := 12; yield_qty := 2; grow_sec := 75;
    WHEN 'pumpkin'    THEN price := 16; sell := 16; yield_qty := 2; grow_sec := 120;
    WHEN 'nightpea'   THEN price := 20; sell := 35; yield_qty := 1; grow_sec := 28800;
    WHEN 'moonmelon'  THEN price := 30; sell := 45; yield_qty := 1; grow_sec := 43200;
    ELSE price := NULL; sell := NULL; yield_qty := NULL; grow_sec := NULL;
  END CASE;
END;
$function$;

CREATE OR REPLACE FUNCTION private.town_yard_catalog_price(p_item_type text, p_kind text)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
BEGIN
  IF p_item_type = 'yard' THEN
    RETURN CASE p_kind
      WHEN 'bench' THEN 75 WHEN 'swing' THEN 220 WHEN 'picnic' THEN 60 WHEN 'hammock' THEN 160
      WHEN 'bbq' THEN 140 WHEN 'gazebo' THEN 480 WHEN 'fountain' THEN 380 WHEN 'pool' THEN 720
      WHEN 'flowerbed' THEN 90 WHEN 'wishtree' THEN 320 WHEN 'arch' THEN 190 WHEN 'tree-round' THEN 100
      WHEN 'tree-cherry' THEN 170 WHEN 'tree-palm' THEN 140 WHEN 'yardlamp' THEN 50 WHEN 'lights' THEN 120
      WHEN 'pethouse' THEN 180 WHEN 'snowman' THEN 80 WHEN 'pumpkin' THEN 65 WHEN 'teaset' THEN 150
      WHEN 'eggchair' THEN 210 WHEN 'tent' THEN 230 WHEN 'firepit' THEN 170 WHEN 'flowercart' THEN 160
      WHEN 'birdbath' THEN 110 WHEN 'windmill' THEN 260 WHEN 'stonelantern' THEN 95 WHEN 'greenhouse' THEN 680
      WHEN 'hottub' THEN 620 WHEN 'marblefountain' THEN 580 WHEN 'gardenbar' THEN 520 WHEN 'cabana' THEN 480
      WHEN 'goldlamp' THEN 360
      ELSE NULL
    END;
  ELSIF p_item_type = 'furniture' THEN
    RETURN CASE p_kind
      WHEN 'sofa' THEN 300 WHEN 'tv' THEN 340 WHEN 'table' THEN 80 WHEN 'rug' THEN 120
      WHEN 'dining' THEN 180 WHEN 'kitchen' THEN 400 WHEN 'bed' THEN 380 WHEN 'wardrobe' THEN 260
      WHEN 'mirror' THEN 90 WHEN 'bookshelf' THEN 200 WHEN 'desk' THEN 160 WHEN 'chair' THEN 60
      WHEN 'piano' THEN 620 WHEN 'plant' THEN 45 WHEN 'lamp' THEN 70 WHEN 'cattree' THEN 110
      WHEN 'toybox' THEN 55
      ELSE NULL
    END;
  ELSIF p_item_type = 'crop' THEN
    RETURN CASE p_kind
      WHEN 'strawberry' THEN 6 WHEN 'tomato' THEN 8 WHEN 'carrot' THEN 5
      WHEN 'blueberry' THEN 11 WHEN 'sunflower' THEN 12 WHEN 'pumpkin' THEN 16
      WHEN 'nightpea' THEN 35 WHEN 'moonmelon' THEN 45
      ELSE NULL
    END;
  END IF;
  RETURN NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION private.town_yard_grant_streak(p_uid uuid, p_day date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_streak integer;
  v_start date;
  v_given jsonb := '[]'::jsonb;
  v_kind text;
  v_ms integer;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_uid::text, 254));
  SELECT s.streak, s.streak_start INTO v_streak, v_start FROM private.town_yard_streak(p_uid, p_day) s;
  FOREACH v_ms IN ARRAY ARRAY[3, 7, 30] LOOP
    IF v_streak >= v_ms AND NOT EXISTS (
      SELECT 1 FROM private.town_yard_streak_rewards
       WHERE user_id = p_uid AND streak_start = v_start AND milestone = v_ms
    ) THEN
      IF v_ms = 3 THEN
        v_kind := 'seedpack';
        INSERT INTO private.town_yard_free_seeds (user_id, qty)
        VALUES (p_uid, 1)
        ON CONFLICT (user_id) DO UPDATE
          SET qty = private.town_yard_free_seeds.qty + 1;
      ELSIF v_ms = 7 THEN
        v_kind := 'bench';
        INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
        VALUES (p_uid, 'yard', 'bench', 0);
      ELSE
        v_kind := 'birdbath';
        INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
        VALUES (p_uid, 'yard', 'birdbath', 0);
      END IF;
      INSERT INTO private.town_yard_streak_rewards (user_id, streak_start, milestone, kind)
      VALUES (p_uid, v_start, v_ms, v_kind);
      v_given := v_given || jsonb_build_array(jsonb_build_object('milestone', v_ms, 'kind', v_kind));
    END IF;
  END LOOP;
  RETURN v_given;
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_signin_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_month text := to_char(private.auckland_today(), 'YYYY-MM');
  v_streak integer;
  v_start date;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT s.streak, s.streak_start INTO v_streak, v_start FROM private.town_yard_streak(v_uid, v_day) s;
  RETURN jsonb_build_object(
    'ok', true,
    'free_seeds', COALESCE((SELECT qty FROM private.town_yard_free_seeds WHERE user_id = v_uid), 0),
    'day', v_day,
    'signed_today', EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = v_uid AND day = v_day),
    'streak', COALESCE(v_streak, 0),
    'makeup_used', EXISTS (SELECT 1 FROM private.town_yard_makeup WHERE user_id = v_uid AND month = v_month),
    'rewards', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('milestone', milestone, 'kind', kind, 'streak_start', streak_start) ORDER BY created_at)
      FROM private.town_yard_streak_rewards WHERE user_id = v_uid
    ), '[]'::jsonb)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_plant(p_plot_idx integer, p_seed_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_price integer;
  v_sell integer;
  v_yield integer;
  v_grow integer;
  v_points integer;
  v_ready timestamptz;
  v_free integer := 0;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN RETURN jsonb_build_object('ok', false, 'error', 'points_blocked'); END IF;
  IF p_plot_idx IS NULL OR p_plot_idx < 0 OR p_plot_idx > 11 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_plot');
  END IF;
  SELECT price, sell, yield_qty, grow_sec INTO v_price, v_sell, v_yield, v_grow
  FROM private.town_yard_seed_spec(p_seed_key);
  IF v_price IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unknown_seed'); END IF;

  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  -- Use one streak seed-pack credit for the next planting.
  SELECT qty INTO v_free FROM private.town_yard_free_seeds WHERE user_id = v_uid FOR UPDATE;
  IF COALESCE(v_free, 0) > 0 THEN
    UPDATE private.town_yard_free_seeds SET qty = qty - 1 WHERE user_id = v_uid;
    v_price := 0;
    v_free := v_free - 1;
  ELSE
    v_free := 0;
  END IF;
  IF v_points < v_price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points', 'points', v_points);
  END IF;

  v_ready := now() + make_interval(secs => v_grow);
  UPDATE public.profiles SET points = v_points - v_price, updated_at = now() WHERE id = v_uid;
  INSERT INTO public.town_yard_plots (user_id, plot_idx, seed_key, ready_at, planted_at)
  VALUES (v_uid, p_plot_idx, p_seed_key, v_ready, now())
  ON CONFLICT (user_id, plot_idx) DO UPDATE
    SET seed_key = EXCLUDED.seed_key, ready_at = EXCLUDED.ready_at, planted_at = now();
  PERFORM private.town_coin_ledger_add(v_uid, -v_price, 'seed_buy');

  RETURN jsonb_build_object('ok', true, 'free_seeds', v_free, 'points', v_points - v_price, 'price', v_price, 'ready_at', v_ready);
END;
$function$;
