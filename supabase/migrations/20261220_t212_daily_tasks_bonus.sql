-- TeamLingua T-212: Daily Tasks All-Completed +50 Coins Bonus
-- DO NOT APPLY AUTOMATICALLY. Review & apply to production Supabase after approval.
--
-- Rules:
--   1. When all daily tasks on the logged-in homepage are completed, award +50 coins.
--   2. At most ONCE per user per Pacific/Auckland calendar day (PRIMARY KEY (user_id, day)).
--   3. Uses existing private.award_points() so anti-abuse & points_award_log stay consistent;
--      no other coin earning/deduction rules are changed.

CREATE TABLE IF NOT EXISTS public.daily_task_bonus_claims (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL, -- Pacific/Auckland date from private.auckland_today()
  points integer NOT NULL DEFAULT 50 CHECK (points = 50),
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

CREATE OR REPLACE FUNCTION public.claim_daily_tasks_all_bonus()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private, pg_temp
AS $$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_rows integer := 0;
  v_awarded integer := 0;
  v_points integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('daily_tasks_all_bonus:' || v_uid::text));

  INSERT INTO public.daily_task_bonus_claims (user_id, day, points)
  VALUES (v_uid, v_today, 50)
  ON CONFLICT (user_id, day) DO NOTHING;

  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows = 0 THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object(
      'ok', false,
      'already_claimed', true,
      'day', v_today,
      'awarded', 0,
      'points', v_points
    );
  END IF;

  v_awarded := private.award_points(v_uid, 50, 'daily_tasks_all_bonus', NULL);
  UPDATE public.daily_task_bonus_claims
     SET points = CASE WHEN v_awarded = 50 THEN 50 ELSE points END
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
