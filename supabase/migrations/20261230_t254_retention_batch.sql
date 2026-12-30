-- t254: yard sign-in streak, overnight crops, friend watering, weekly decoration contest
-- Overnight crops. Hourly yield uses pumpkin, the lowest existing rate:
-- pumpkin profit = 16*2 - 16 = 16 per 120s = 480 coins/hour.
-- 8h profit 3840, 12h profit 5760. yield 1.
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
    WHEN 'nightpea'   THEN price := 20; sell := 3860; yield_qty := 1; grow_sec := 28800;
    WHEN 'moonmelon'  THEN price := 20; sell := 5780; yield_qty := 1; grow_sec := 43200;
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
      WHEN 'nightpea' THEN 3860 WHEN 'moonmelon' THEN 5780
      ELSE NULL
    END;
  END IF;
  RETURN NULL;
END;
$function$;

CREATE TABLE IF NOT EXISTS private.town_yard_signins (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  makeup boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS private.town_yard_makeup (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month text NOT NULL,
  used_day date NOT NULL,
  PRIMARY KEY (user_id, month)
);
CREATE TABLE IF NOT EXISTS private.town_yard_streak_rewards (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  streak_start date NOT NULL,
  milestone integer NOT NULL CHECK (milestone IN (3, 7, 30)),
  kind text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, streak_start, milestone)
);
CREATE TABLE IF NOT EXISTS private.town_yard_waters (
  waterer uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  waterer_coins integer NOT NULL DEFAULT 0,
  owner_coins integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (waterer, owner, day)
);
CREATE TABLE IF NOT EXISTS private.town_yard_votes (
  voter uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (voter, week_start)
);
CREATE TABLE IF NOT EXISTS private.town_yard_contest_awards (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  rank integer NOT NULL CHECK (rank BETWEEN 1 AND 3),
  kind text NOT NULL,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, week_start)
);
ALTER TABLE private.town_yard_signins ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.town_yard_makeup ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.town_yard_streak_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.town_yard_waters ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.town_yard_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.town_yard_contest_awards ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_yard_signins, private.town_yard_makeup, private.town_yard_streak_rewards, private.town_yard_waters, private.town_yard_votes, private.town_yard_contest_awards FROM anon, authenticated;

CREATE OR REPLACE FUNCTION private.town_yard_streak(p_uid uuid, p_day date, OUT streak integer, OUT streak_start date)
 RETURNS record
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
DECLARE
  v_cursor date;
BEGIN
  streak := 0;
  streak_start := NULL;
  IF EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = p_uid AND day = p_day) THEN
    v_cursor := p_day;
  ELSIF EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = p_uid AND day = p_day - 1) THEN
    v_cursor := p_day - 1;
  ELSE
    RETURN;
  END IF;
  streak_start := v_cursor;
  WHILE EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = p_uid AND day = v_cursor) LOOP
    streak := streak + 1;
    v_cursor := v_cursor - 1;
    streak_start := v_cursor + 1;
  END LOOP;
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
  SELECT s.streak, s.streak_start INTO v_streak, v_start FROM private.town_yard_streak(p_uid, p_day) s;
  FOREACH v_ms IN ARRAY ARRAY[3, 7, 30] LOOP
    IF v_streak >= v_ms AND NOT EXISTS (
      SELECT 1 FROM private.town_yard_streak_rewards
       WHERE user_id = p_uid AND streak_start = v_start AND milestone = v_ms
    ) THEN
      IF v_ms = 3 THEN
        v_kind := 'seedpack';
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

CREATE OR REPLACE FUNCTION public.town_yard_signin()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_given jsonb;
  v_streak integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  INSERT INTO private.town_yard_signins (user_id, day, makeup)
  VALUES (v_uid, v_day, false)
  ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_signed');
  END IF;
  v_given := private.town_yard_grant_streak(v_uid, v_day);
  SELECT s.streak INTO v_streak FROM private.town_yard_streak(v_uid, v_day) s;
  RETURN jsonb_build_object('ok', true, 'day', v_day, 'streak', v_streak, 'granted', v_given, 'coins', 0);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_signin_makeup()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_miss date := private.auckland_today() - 1;
  v_month text := to_char(private.auckland_today(), 'YYYY-MM');
  v_given jsonb;
  v_streak integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF EXISTS (SELECT 1 FROM private.town_yard_makeup WHERE user_id = v_uid AND month = v_month) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'makeup_used');
  END IF;
  IF EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = v_uid AND day = v_miss) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'no_missed_day');
  END IF;
  INSERT INTO private.town_yard_signins (user_id, day, makeup) VALUES (v_uid, v_miss, true);
  INSERT INTO private.town_yard_makeup (user_id, month, used_day) VALUES (v_uid, v_month, v_miss);
  v_given := private.town_yard_grant_streak(v_uid, v_day);
  SELECT s.streak INTO v_streak FROM private.town_yard_streak(v_uid, v_day) s;
  RETURN jsonb_build_object('ok', true, 'filled', v_miss, 'streak', v_streak, 'granted', v_given, 'coins', 0);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_water_friend(p_owner uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_count integer;
  v_earned integer;
  v_w integer := 0;
  v_o integer := 0;
  v_wp integer;
  v_op integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF p_owner IS NULL OR p_owner = v_uid THEN RETURN jsonb_build_object('ok', false, 'error', 'bad_friend'); END IF;
  IF NOT private.farm_are_friends(v_uid, p_owner) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_friends');
  END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (v_uid, p_owner) ORDER BY id FOR UPDATE;
  IF EXISTS (SELECT 1 FROM private.town_yard_waters WHERE waterer = v_uid AND owner = p_owner AND day = v_day) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_watered');
  END IF;
  SELECT count(*) INTO v_count FROM private.town_yard_waters WHERE waterer = v_uid AND day = v_day;
  IF v_count >= 5 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit');
  END IF;

  SELECT COALESCE(sum(c), 0) INTO v_earned FROM (
    SELECT waterer_coins AS c FROM private.town_yard_waters WHERE waterer = v_uid AND day = v_day
    UNION ALL
    SELECT owner_coins FROM private.town_yard_waters WHERE owner = v_uid AND day = v_day
  ) x;
  IF v_earned < 10 AND NOT private.is_points_blocked(v_uid) THEN v_w := LEAST(2, 10 - v_earned); END IF;

  SELECT COALESCE(sum(c), 0) INTO v_earned FROM (
    SELECT waterer_coins AS c FROM private.town_yard_waters WHERE waterer = p_owner AND day = v_day
    UNION ALL
    SELECT owner_coins FROM private.town_yard_waters WHERE owner = p_owner AND day = v_day
  ) x;
  IF v_earned < 10 AND NOT private.is_points_blocked(p_owner) THEN v_o := LEAST(2, 10 - v_earned); END IF;

  INSERT INTO private.town_yard_waters (waterer, owner, day, waterer_coins, owner_coins)
  VALUES (v_uid, p_owner, v_day, v_w, v_o);

  IF v_w > 0 THEN
    UPDATE public.profiles SET points = COALESCE(points, 0) + v_w WHERE id = v_uid RETURNING points INTO v_wp;
  ELSE
    SELECT COALESCE(points, 0) INTO v_wp FROM public.profiles WHERE id = v_uid;
  END IF;
  IF v_o > 0 THEN
    UPDATE public.profiles SET points = COALESCE(points, 0) + v_o WHERE id = p_owner RETURNING points INTO v_op;
  END IF;

  RETURN jsonb_build_object(
    'ok', true, 'waterer_coins', v_w, 'owner_coins', v_o,
    'points', v_wp, 'watered_today', v_count + 1, 'daily_limit', 5
  );
END;
$function$;

CREATE OR REPLACE FUNCTION private.town_yard_week_start(p_day date)
 RETURNS date
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  SELECT (p_day - ((EXTRACT(ISODOW FROM p_day)::int) - 1));
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_contest_vote(p_owner uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_week date := private.town_yard_week_start(private.auckland_today());
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF p_owner IS NULL OR p_owner = v_uid THEN RETURN jsonb_build_object('ok', false, 'error', 'own_yard'); END IF;
  INSERT INTO private.town_yard_votes (voter, owner, week_start)
  VALUES (v_uid, p_owner, v_week)
  ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_voted', 'week_start', v_week);
  END IF;
  RETURN jsonb_build_object('ok', true, 'week_start', v_week, 'owner', p_owner);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_contest_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_week date := private.town_yard_week_start(private.auckland_today());
  v_prev date := private.town_yard_week_start(private.auckland_today()) - 7;
  v_board jsonb;
  v_voted uuid;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT owner INTO v_voted FROM private.town_yard_votes WHERE voter = v_uid AND week_start = v_week;
  SELECT COALESCE(jsonb_agg(jsonb_build_object('owner', owner, 'votes', votes) ORDER BY votes DESC, owner), '[]'::jsonb)
    INTO v_board
    FROM (
      SELECT owner, count(*)::int AS votes
        FROM private.town_yard_votes
       WHERE week_start = v_week
       GROUP BY owner
       ORDER BY votes DESC, owner
       LIMIT 10
    ) s;
  RETURN jsonb_build_object(
    'ok', true, 'week_start', v_week, 'prev_week', v_prev,
    'voted_owner', v_voted, 'board', v_board,
    'claimed_prev', EXISTS (SELECT 1 FROM private.town_yard_contest_awards WHERE user_id = v_uid AND week_start = v_prev)
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_contest_claim()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_prev date := private.town_yard_week_start(private.auckland_today()) - 7;
  v_rank integer;
  v_kind text;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF EXISTS (SELECT 1 FROM private.town_yard_contest_awards WHERE user_id = v_uid AND week_start = v_prev) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_claimed');
  END IF;
  SELECT rank INTO v_rank FROM (
    SELECT owner, rank() OVER (ORDER BY count(*) DESC, owner) AS rank
      FROM private.town_yard_votes
     WHERE week_start = v_prev
     GROUP BY owner
  ) s WHERE owner = v_uid;
  IF v_rank IS NULL OR v_rank > 3 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_winner', 'week_start', v_prev);
  END IF;
  v_kind := CASE v_rank WHEN 1 THEN 'picnic' WHEN 2 THEN 'flowerbed' ELSE 'birdbath' END;
  INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
  VALUES (v_uid, 'yard', v_kind, 0);
  INSERT INTO private.town_yard_contest_awards (user_id, week_start, rank, kind)
  VALUES (v_uid, v_prev, v_rank, v_kind);
  RETURN jsonb_build_object('ok', true, 'rank', v_rank, 'kind', v_kind, 'week_start', v_prev, 'coins', 0);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_contest_settle(p_week date DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_week date := COALESCE(p_week, private.town_yard_week_start(private.auckland_today()) - 7);
  v_row record;
  v_kind text;
  v_n integer := 0;
BEGIN
  FOR v_row IN
    SELECT owner, rank FROM (
      SELECT owner, rank() OVER (ORDER BY count(*) DESC, owner) AS rank
        FROM private.town_yard_votes
       WHERE week_start = v_week
       GROUP BY owner
    ) s WHERE rank <= 3
  LOOP
    IF NOT EXISTS (SELECT 1 FROM private.town_yard_contest_awards WHERE user_id = v_row.owner AND week_start = v_week) THEN
      v_kind := CASE v_row.rank WHEN 1 THEN 'picnic' WHEN 2 THEN 'flowerbed' ELSE 'birdbath' END;
      INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
      VALUES (v_row.owner, 'yard', v_kind, 0);
      INSERT INTO private.town_yard_contest_awards (user_id, week_start, rank, kind)
      VALUES (v_row.owner, v_week, v_row.rank, v_kind);
      v_n := v_n + 1;
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'week_start', v_week, 'awarded', v_n);
END;
$function$;

REVOKE ALL ON FUNCTION public.town_yard_signin_status() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_signin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_signin_makeup() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_water_friend(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_contest_vote(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_contest_status() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_contest_claim() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_yard_contest_settle(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.town_yard_signin_status() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_signin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_signin_makeup() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_water_friend(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_contest_vote(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_contest_status() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_contest_claim() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_yard_contest_settle(date) TO service_role;
