-- TeamLingua T-212: Daily Tasks All-Completed +50 Coins Bonus (Server-Verified)
-- Rules:
--   1. When all 4 daily tasks are completed on the same Pacific/Auckland day, award +50 coins:
--        - main:  Completed a 3-question Life main round via start_life_main_round() + complete_life_main_round()
--        - farm:  Harvested a ripe crop via farm_harvest() (recorded by AFTER UPDATE trigger on public.farm_plots)
--        - pet:   Fed pet via buy_pet_food() (recorded by AFTER UPDATE trigger on public.pets) or partner_feed_pet()
--        - wrong: Reviewed at least 1 wrong question today in public.daily_question_answers (question_id LIKE 'review:%'),
--                 OR has 0 unmastered wrong answers in public.wrong_answers
--   2. At most ONCE per user per Pacific/Auckland calendar day (PRIMARY KEY (user_id, day)).
--   3. Uses existing private.award_points() so anti-abuse & points_award_log stay consistent;
--      no other coin earning/deduction rules are changed.

CREATE TABLE IF NOT EXISTS public.daily_task_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL, -- Pacific/Auckland date from private.auckland_today()
  main_done_at timestamptz,
  farm_done_at timestamptz,
  pet_done_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

ALTER TABLE public.daily_task_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own daily task progress" ON public.daily_task_progress;
CREATE POLICY "Users can view own daily task progress"
  ON public.daily_task_progress
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE TABLE IF NOT EXISTS private.life_main_rounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  event_id text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_life_main_rounds_user_day
  ON private.life_main_rounds (user_id, day);

CREATE TABLE IF NOT EXISTS public.daily_task_bonus_claims (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL, -- Pacific/Auckland date from private.auckland_today()
  points integer NOT NULL DEFAULT 50 CHECK (points IN (0, 50)),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

ALTER TABLE public.daily_task_bonus_claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own daily task bonus claims" ON public.daily_task_bonus_claims;
CREATE POLICY "Users can view own daily task bonus claims"
  ON public.daily_task_bonus_claims
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Server-only trigger: record farm harvest when farm_harvest() clears a planted plot
-- (public.farm_plots has SELECT-only RLS for authenticated, so clients cannot spoof this.)
CREATE OR REPLACE FUNCTION private.trg_daily_task_farm_harvest()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF OLD.crop_key IS NOT NULL AND NEW.crop_key IS NULL THEN
    INSERT INTO public.daily_task_progress (user_id, day, farm_done_at, updated_at)
    VALUES (NEW.owner_id, private.auckland_today(), now(), now())
    ON CONFLICT (user_id, day) DO UPDATE
      SET farm_done_at = COALESCE(public.daily_task_progress.farm_done_at, EXCLUDED.farm_done_at),
          updated_at = now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_t212_daily_farm_harvest ON public.farm_plots;
CREATE TRIGGER trg_t212_daily_farm_harvest
  AFTER UPDATE OF crop_key ON public.farm_plots
  FOR EACH ROW
  EXECUTE FUNCTION private.trg_daily_task_farm_harvest();

-- Server-only trigger: record pet feeding when buy_pet_food() increases pet fullness
-- (public.pets has SELECT-only RLS for authenticated, so clients cannot spoof this.)
CREATE OR REPLACE FUNCTION private.trg_daily_task_pet_feed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
BEGIN
  IF COALESCE(NEW.fullness, 0) > COALESCE(OLD.fullness, 0) THEN
    INSERT INTO public.daily_task_progress (user_id, day, pet_done_at, updated_at)
    VALUES (NEW.user_id, private.auckland_today(), now(), now())
    ON CONFLICT (user_id, day) DO UPDATE
      SET pet_done_at = COALESCE(public.daily_task_progress.pet_done_at, EXCLUDED.pet_done_at),
          updated_at = now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_t212_daily_pet_feed ON public.pets;
CREATE TRIGGER trg_t212_daily_pet_feed
  AFTER UPDATE OF fullness ON public.pets
  FOR EACH ROW
  EXECUTE FUNCTION private.trg_daily_task_pet_feed();

-- Main story round step 1: start a server-tracked round for one of the valid Life events
CREATE OR REPLACE FUNCTION public.start_life_main_round(p_event_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_ev text := btrim(COALESCE(p_event_id, ''));
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;
  IF v_ev NOT IN (
    'arr_taxi', 'arr_sim', 'rent_bond', 'rent_leak',
    'job_cv', 'job_phone', 'iv_intro', 'iv_salary',
    'work_standup', 'work_landlord_return'
  ) THEN
    RAISE EXCEPTION 'invalid_event';
  END IF;

  INSERT INTO private.life_main_rounds (user_id, day, event_id, started_at)
  VALUES (v_uid, v_today, v_ev, now())
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('ok', true, 'round_id', v_id, 'day', v_today);
END;
$$;

REVOKE ALL ON FUNCTION public.start_life_main_round(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.start_life_main_round(text) TO authenticated;

-- Main story round step 2: verify server-started round (>=3s elapsed, 3 valid answers) and record main_done_at
CREATE OR REPLACE FUNCTION public.complete_life_main_round(p_round_id uuid, p_choices integer[])
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_round private.life_main_rounds;
  v_c integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;
  IF p_round_id IS NULL THEN
    RAISE EXCEPTION 'invalid_round';
  END IF;
  IF p_choices IS NULL OR array_length(p_choices, 1) <> 3 THEN
    RAISE EXCEPTION 'invalid_choices';
  END IF;
  FOREACH v_c IN ARRAY p_choices LOOP
    IF v_c IS NULL OR v_c < 0 OR v_c > 2 THEN
      RAISE EXCEPTION 'invalid_choices';
    END IF;
  END LOOP;

  SELECT * INTO v_round
  FROM private.life_main_rounds
  WHERE id = p_round_id AND user_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'round_not_found';
  END IF;
  IF v_round.day <> v_today THEN
    RAISE EXCEPTION 'round_expired';
  END IF;
  IF v_round.completed_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'already_completed', true, 'day', v_today);
  END IF;
  IF now() - v_round.started_at < interval '3 seconds' THEN
    RAISE EXCEPTION 'round_too_fast';
  END IF;

  UPDATE private.life_main_rounds
  SET completed_at = now()
  WHERE id = v_round.id;

  INSERT INTO public.daily_task_progress (user_id, day, main_done_at, updated_at)
  VALUES (v_uid, v_today, now(), now())
  ON CONFLICT (user_id, day) DO UPDATE
    SET main_done_at = COALESCE(public.daily_task_progress.main_done_at, EXCLUDED.main_done_at),
        updated_at = now();

  RETURN jsonb_build_object('ok', true, 'already_completed', false, 'day', v_today);
END;
$$;

REVOKE ALL ON FUNCTION public.complete_life_main_round(uuid, integer[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_life_main_round(uuid, integer[]) TO authenticated;

-- Shared helper: evaluate today's 4 tasks strictly from server-side tables
CREATE OR REPLACE FUNCTION private.daily_tasks_eval(p_uid uuid, p_day date)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_prog public.daily_task_progress;
  v_main boolean := false;
  v_farm boolean := false;
  v_pet boolean := false;
  v_wrong boolean := false;
  v_unmastered_wrong integer := 0;
  v_claimed boolean := false;
  v_missing text[] := ARRAY[]::text[];
BEGIN
  SELECT * INTO v_prog
  FROM public.daily_task_progress
  WHERE user_id = p_uid AND day = p_day;

  v_main := (v_prog.main_done_at IS NOT NULL);
  v_farm := (v_prog.farm_done_at IS NOT NULL);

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
      SELECT 1
      FROM public.daily_question_answers dqa
      WHERE dqa.user_id = p_uid
        AND dqa.day = p_day
        AND dqa.question_id LIKE 'review:%'
    );
  END IF;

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
    'unmastered_wrong', v_unmastered_wrong,
    'all_done', (v_main AND v_farm AND v_pet AND v_wrong),
    'missing', to_jsonb(v_missing),
    'claimed', v_claimed
  );
END;
$$;

-- Read-only status RPC for homepage sync
CREATE OR REPLACE FUNCTION public.get_daily_tasks_status()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;
  RETURN jsonb_build_object('ok', true) || private.daily_tasks_eval(v_uid, private.auckland_today());
END;
$$;

REVOKE ALL ON FUNCTION public.get_daily_tasks_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_daily_tasks_status() TO authenticated;

-- Atomic server-verified +50 coins bonus claim (once per Pacific/Auckland day)
CREATE OR REPLACE FUNCTION public.claim_daily_tasks_all_bonus()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_eval jsonb;
  v_rows integer := 0;
  v_awarded integer := 0;
  v_points integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('daily_tasks_all_bonus:' || v_uid::text));

  v_eval := private.daily_tasks_eval(v_uid, v_today);

  IF COALESCE((v_eval->>'claimed')::boolean, false) THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'already_claimed',
      'already_claimed', true,
      'day', v_today,
      'awarded', 0,
      'points', v_points
    );
  END IF;

  IF NOT COALESCE((v_eval->>'all_done')::boolean, false) THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'tasks_incomplete',
      'missing', v_eval->'missing',
      'day', v_today,
      'awarded', 0,
      'points', v_points
    );
  END IF;

  INSERT INTO public.daily_task_bonus_claims (user_id, day, points)
  VALUES (v_uid, v_today, 50)
  ON CONFLICT (user_id, day) DO NOTHING;

  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows = 0 THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'already_claimed',
      'already_claimed', true,
      'day', v_today,
      'awarded', 0,
      'points', v_points
    );
  END IF;

  v_awarded := private.award_points(v_uid, 50, 'daily_tasks_all_bonus', NULL);
  UPDATE public.daily_task_bonus_claims
     SET points = CASE WHEN v_awarded IN (0, 50) THEN v_awarded ELSE points END
   WHERE user_id = v_uid AND day = v_today;

  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;

  RETURN jsonb_build_object(
    'ok', true,
    'already_claimed', false,
    'day', v_today,
    'awarded', v_awarded,
    'points', v_points
  );
END;
$$;

REVOKE ALL ON FUNCTION public.claim_daily_tasks_all_bonus() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_daily_tasks_all_bonus() TO authenticated;
