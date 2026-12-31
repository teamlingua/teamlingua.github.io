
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
    'all_done', (v_main AND v_farm AND v_pet AND v_wrong AND v_town),
    'missing', to_jsonb(v_missing),
    'claimed', v_claimed
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_record_pet_feed(p_satiety integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_sat integer := GREATEST(0, LEAST(100, COALESCE(p_satiety, 0)));
  v_pet public.pets;
  v_now integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'login_required');
  END IF;
  v_pet := private.persist_pet_decay(v_uid);
  SELECT * INTO v_pet FROM public.pets WHERE user_id = v_uid AND COALESCE(is_active, true) ORDER BY updated_at DESC NULLS LAST LIMIT 1;
  IF v_pet.id IS NULL THEN
    SELECT * INTO v_pet FROM public.pets WHERE user_id = v_uid ORDER BY created_at LIMIT 1;
  END IF;
  IF v_pet.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'no_pet');
  END IF;
  v_now := COALESCE(v_pet.fullness, 0);
  IF v_sat > v_now THEN
    UPDATE public.pets
       SET fullness = v_sat, fullness_as_of = now(), updated_at = now()
     WHERE id = v_pet.id;
  ELSE
    INSERT INTO public.daily_task_progress (user_id, day, pet_done_at, updated_at)
    VALUES (v_uid, private.auckland_today(), now(), now())
    ON CONFLICT (user_id, day) DO UPDATE
      SET pet_done_at = COALESCE(public.daily_task_progress.pet_done_at, EXCLUDED.pet_done_at),
          updated_at = now();
  END IF;
  SELECT COALESCE(fullness, 0) INTO v_now FROM public.pets WHERE id = v_pet.id;
  RETURN jsonb_build_object('ok', true, 'fullness', v_now);
END;
$function$;

CREATE OR REPLACE FUNCTION public.award_life_main_round_coins(p_round_id uuid, p_earned integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_round private.life_main_rounds;
  v_amt integer := GREATEST(1, LEAST(3, COALESCE(p_earned, 1)));
  v_awarded integer := 0;
  v_points integer := 0;
  v_src text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO v_round FROM private.life_main_rounds WHERE id = p_round_id AND user_id = v_uid;
  IF NOT FOUND THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object('ok', false, 'reason', 'round_not_found', 'points', v_points);
  END IF;
  IF v_round.completed_at IS NULL THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object('ok', false, 'reason', 'round_incomplete', 'points', v_points);
  END IF;
  v_src := 'life_main:' || v_round.id::text;
  PERFORM pg_advisory_xact_lock(hashtext(v_src));
  IF EXISTS (SELECT 1 FROM private.town_coin_ledger l WHERE l.user_id = v_uid AND l.source = v_src) THEN
    SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
    RETURN jsonb_build_object('ok', true, 'already', true, 'awarded', 0, 'points', v_points);
  END IF;
  v_awarded := private.award_points(v_uid, v_amt, 'life_main_round', NULL);
  IF v_awarded > 0 THEN
    PERFORM private.town_coin_ledger_add(v_uid, v_awarded, v_src);
  END IF;
  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
  RETURN jsonb_build_object('ok', true, 'already', false, 'awarded', v_awarded, 'points', v_points);
END;
$function$;

GRANT EXECUTE ON FUNCTION public.town_record_pet_feed(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.award_life_main_round_coins(uuid, integer) TO authenticated;
