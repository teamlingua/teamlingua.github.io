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
  v_reviewed integer := 0;
  v_need integer := 0;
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
    )
    OR EXISTS (
      SELECT 1
      FROM public.town_yard_plots yp
      WHERE yp.user_id = p_uid
        AND yp.planted_at IS NOT NULL
        AND (yp.planted_at AT TIME ZONE 'Pacific/Auckland')::date = p_day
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

  SELECT count(*) INTO v_reviewed FROM (
    SELECT l.question_id FROM private.daily_wrong_review_log l
     WHERE l.user_id = p_uid AND l.day = p_day
    UNION
    SELECT dqa.question_id FROM public.daily_question_answers dqa
     WHERE dqa.user_id = p_uid AND dqa.day = p_day AND dqa.question_id LIKE 'review:%'
  ) q;

  IF v_unmastered_wrong = 0 AND COALESCE(v_reviewed, 0) = 0 THEN
    v_wrong := true;
  ELSE
    v_need := LEAST(5, COALESCE(v_reviewed, 0) + v_unmastered_wrong);
    v_wrong := COALESCE(v_reviewed, 0) >= v_need AND v_need > 0;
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
    'wrong_reviewed', COALESCE(v_reviewed, 0),
    'wrong_need', CASE WHEN v_unmastered_wrong = 0 AND COALESCE(v_reviewed, 0) = 0 THEN 0 ELSE LEAST(5, COALESCE(v_reviewed, 0) + v_unmastered_wrong) END,
    'all_done', (v_main AND v_farm AND v_pet AND v_wrong AND v_town),
    'missing', to_jsonb(v_missing),
    'claimed', v_claimed
  );
END;
$function$;

