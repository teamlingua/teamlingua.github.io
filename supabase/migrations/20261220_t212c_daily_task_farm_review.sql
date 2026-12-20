-- TeamLingua T-212c: daily side-quest rules (PREVIEW ONLY until Aaron approves launch)
--   farm:  complete when the user harvested, planted, OR watered on their own plots today (Pacific/Auckland).
--          Harvest stays recorded by the existing trigger (daily_task_progress.farm_done_at).
--          Planting/watering are read from farm_plots.planted_at / watered_at, so actions earlier today count too.
--   wrong: complete when the user reviewed at least 1 wrong question today, even if the answer was wrong.
--          Review attempts are recorded explicitly by tl85_answer_question when the client calls it with
--          p_is_review = true (wrong-book review mode), right or wrong answer. Ordinary practice mistakes
--          (p_is_review = false) are not recorded, even when they update an existing wrong_answers row.
--          Correct reviews already recorded today as 'review:%' rows still count.
--          0 unmastered wrong answers still counts as complete.
-- Does not change harvest rewards, seeds, crop growth, or answer points.

CREATE TABLE IF NOT EXISTS private.daily_wrong_review_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  question_id text NOT NULL,
  is_correct boolean,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_daily_wrong_review_log_user_day
  ON private.daily_wrong_review_log (user_id, day);
REVOKE ALL ON private.daily_wrong_review_log FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.tl85_answer_question(p_question_id text, p_answer jsonb DEFAULT '{}'::jsonb, p_is_review boolean DEFAULT false, p_client_correct boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
declare
  uid uuid := auth.uid();
  v_qid text := left(btrim(coalesce(p_question_id, '')), 120);
  v_day date := private.auckland_today();
  v_q jsonb; v_correct boolean; v_inserted boolean := false; v_awarded int := 0;
  prof public.profiles; v_level int; v_qlevel int; v_below boolean := false; v_capped boolean := false;
  v_cap int; v_used int; v_review_count int; rec public.pets; v_win jsonb; v_done int; v_cor int; v_acc numeric;
  v_sklv int; v_level_new int; v_change int := 0; v_counts boolean := false; v_sk jsonb;
begin
  if uid is null then raise exception '未登录'; end if;
  if v_qid = '' then raise exception '缺少题目信息'; end if;
  select * into prof from public.profiles where id = uid for update;
  if prof.id is null then raise exception '未找到资料'; end if;
  v_q := private.tl85_resolve_question(v_qid, uid);
  if v_q is null then
    if coalesce(p_is_review, false) then
      insert into private.daily_wrong_review_log (user_id, day, question_id, is_correct)
      values (uid, v_day, v_qid, null);
    end if;
    return jsonb_build_object('ok', true, 'known', false, 'judged', false, 'is_correct', false, 'already_today', false,
      'allow_score', false, 'points_awarded', 0, 'points', prof.points, 'reason', 'unknown_question',
      'level', prof.level, 'level_window', prof.level_window);
  end if;
  v_correct := private.tl85_judge(v_q, coalesce(p_answer, '{}'::jsonb), p_client_correct);
  v_level := greatest(1, coalesce(prof.level, 1));
  v_qlevel := case when coalesce((v_q->>'zero')::boolean, false) then 1 else coalesce((v_q->>'level')::int, 1) end;
  select question_daily_cap into v_cap from private.points_device_config where id;
  select coalesce(points, 0) into v_used from private.tl85_question_points_daily where user_id = uid and day = v_day;
  v_used := coalesce(v_used, 0);

  if coalesce(p_is_review, false) then
    -- T-212c: explicit review attempt record, right or wrong. Does not award points.
    insert into private.daily_wrong_review_log (user_id, day, question_id, is_correct)
    values (uid, v_day, v_qid, v_correct);
    if v_correct then
      select count(*) into v_review_count from public.daily_question_answers
       where user_id = uid and day = v_day and question_id like 'review:%';
      if v_review_count < 5 then
        insert into public.daily_question_answers (user_id, day, question_id, bounty_open, skills_open, is_correct)
        values (uid, v_day, 'review:' || left(v_qid, 80), false, false, true)
        on conflict (user_id, day, question_id) do nothing returning true into v_inserted;
        if coalesce(v_inserted, false) then
          if v_cap > 0 and v_used >= v_cap then v_capped := true;
          else v_awarded := private.award_points(uid, 1, 'question_review'); end if;
        end if;
      end if;
    end if;
    if v_awarded > 0 then
      insert into private.tl85_question_points_daily (user_id, day, points) values (uid, v_day, v_awarded)
      on conflict (user_id, day) do update set points = private.tl85_question_points_daily.points + excluded.points;
      rec := private.pet_award_practice(uid, 4, 2);
    end if;
    select points into prof.points from public.profiles where id = uid;
    return jsonb_build_object('ok', true, 'known', true, 'judged', (v_q->>'skill') <> 'speaking', 'is_correct', v_correct,
      'already_today', false, 'allow_score', (v_awarded > 0 or not v_correct), 'review', true, 'capped', v_capped,
      'points_awarded', v_awarded, 'points', prof.points, 'level', prof.level, 'level_window', prof.level_window,
      'pet', case when rec.id is null then null else private.pet_snapshot(rec) end);
  end if;

  insert into public.daily_question_answers (user_id, day, question_id, bounty_open, skills_open, is_correct)
  values (uid, v_day, v_qid, v_correct, v_correct, v_correct)
  on conflict (user_id, day, question_id) do nothing returning true into v_inserted;
  if not coalesce(v_inserted, false) then
    return jsonb_build_object('ok', true, 'known', true, 'judged', (v_q->>'skill') <> 'speaking', 'is_correct', v_correct,
      'already_today', true, 'allow_score', false, 'points_awarded', 0, 'points', prof.points,
      'level', prof.level, 'level_window', prof.level_window);
  end if;

  if v_correct then
    -- r104b: below-level = question level below this skill's level (per-skill levels); restored anti-farming rule
    select coalesce((s.state -> private.r104_skill_of(v_q->>'skill') ->> 'lv')::int, v_level) into v_sklv from public.skill_levels s where s.user_id = uid;
    v_below := not coalesce((v_q->>'officer')::boolean, false) and v_qlevel < coalesce(v_sklv, v_level);
    if v_cap > 0 and v_used >= v_cap then v_capped := true;
    else v_awarded := private.award_points(uid, 1, 'question'); end if;
    if v_awarded > 0 then
      insert into private.tl85_question_points_daily (user_id, day, points) values (uid, v_day, v_awarded)
      on conflict (user_id, day) do update set points = private.tl85_question_points_daily.points + excluded.points;
    end if;
    rec := private.pet_award_practice(uid, 4, 2);
  end if;

  -- r104: per-skill levels replace the single 15-answer window
  if not coalesce((v_q->>'zero')::boolean, false) and not coalesce((v_q->>'officer')::boolean, false) then
    v_sk := private.r104_apply_answer(uid, private.r104_skill_of(v_q->>'skill'), (v_q->>'level')::int, v_correct);
  end if;
  select level into v_level_new from public.profiles where id = uid;
  v_win := coalesce(prof.level_window, '[]'::jsonb);
  if v_level_new is distinct from v_level then v_change := sign(v_level_new - v_level)::int; end if;
  update public.profiles
     set questions_done = coalesce(questions_done, 0) + 1,
         correct_count = coalesce(correct_count, 0) + case when v_correct then 1 else 0 end,
         level = v_level_new, level_window = v_win, updated_at = now()
   where id = uid
   returning * into prof;
  return jsonb_build_object('ok', true, 'known', true, 'judged', (v_q->>'skill') <> 'speaking', 'is_correct', v_correct,
    'already_today', false, 'allow_score', true, 'below_level', v_below, 'question_level', v_qlevel, 'capped', v_capped,
    'points_awarded', v_awarded, 'points', prof.points, 'level', prof.level, 'level_window', prof.level_window,
    'level_change', v_change, 'questions_done', prof.questions_done, 'correct_count', prof.correct_count,
    'pet', case when rec.id is null then null else private.pet_snapshot(rec) end, 'skill', v_sk);
end $function$;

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
    -- T-212c: explicit review attempt today (right or wrong), or an earlier correct review row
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
