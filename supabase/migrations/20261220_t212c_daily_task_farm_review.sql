-- TeamLingua T-212c: daily side-quest rules (PREVIEW ONLY until Aaron approves launch)
--   farm:  complete when the user harvested, planted, OR watered on their own plots today (Pacific/Auckland).
--          Harvest stays recorded by the existing trigger (daily_task_progress.farm_done_at).
--          Planting/watering are read from farm_plots.planted_at / watered_at, so actions earlier today count too.
--          (Harvest clears planted_at/watered_at, but the harvest trigger already recorded it.)
--   wrong: complete when the user reviewed at least 1 wrong question today, even if the answer was wrong.
--          Correct reviews: existing 'review:%' rows in daily_question_answers.
--          Any review (right or wrong) updates that wrong_answers row, so a row updated today that was
--          created earlier also counts. 0 unmastered wrong answers still counts as complete.
-- Does not change harvest rewards, seeds, crop growth, or answer points.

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
  v_unmastered_wrong integer := 0;
  v_claimed boolean := false;
  v_missing text[] := ARRAY[]::text[];
BEGIN
  SELECT * INTO v_prog
  FROM public.daily_task_progress
  WHERE user_id = p_uid AND day = p_day;

  v_main := (v_prog.main_done_at IS NOT NULL);

  -- T-212c: harvested (trigger) OR planted OR watered today on own plots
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
    -- T-212c: correct review (review:% row) OR any review today of an existing wrong question,
    -- including a wrong review answer (review updates the wrong_answers row).
    v_wrong := EXISTS (
      SELECT 1
      FROM public.daily_question_answers dqa
      WHERE dqa.user_id = p_uid
        AND dqa.day = p_day
        AND dqa.question_id LIKE 'review:%'
    ) OR EXISTS (
      SELECT 1
      FROM public.wrong_answers wa
      WHERE wa.user_id = p_uid
        AND (wa.updated_at AT TIME ZONE 'Pacific/Auckland')::date = p_day
        AND wa.updated_at > wa.created_at + interval '2 seconds'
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
$function$;
