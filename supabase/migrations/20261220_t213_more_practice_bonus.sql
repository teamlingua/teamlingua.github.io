-- TeamLingua T-213 preview: 想多练 coin chest (NOT APPLIED; preview only)
-- Rule: in 「想多练」, after every 5 questions answered (right or wrong), one coin chest drops.
--       No daily limit on chests: one chest per completed set of 5. Not limited to once a day.
--       Opening a chest gives a random whole number of coins from 3 to 10, chosen and awarded by the server.
--       Each chest (each set of 5) can be opened only once.
--       Existing +1 coin per correct answer, its daily cap of 300 and same-question-once-per-day rule are unchanged.
-- Counting: tl85_answer_question gets an optional p_source. Only calls with p_source = 'more_practice'
--       and p_is_review = false are recorded. Ordinary practice, wrong-book review and the main line
--       never send p_source, so they do not count.
--       Each question counts once per Pacific/Auckland day (same question answered again the same day does not add).
--       Progress carries across days.
-- Old clients that omit p_source behave exactly as before.

CREATE TABLE IF NOT EXISTS private.tl213_more_practice_answers (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  question_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day, question_id)
);
REVOKE ALL ON private.tl213_more_practice_answers FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.tl213_more_practice_chests (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chest_no integer NOT NULL,
  amount integer CHECK (amount IS NULL OR (amount >= 3 AND amount <= 10)),
  dropped_at timestamptz NOT NULL DEFAULT now(),
  opened_at timestamptz,
  PRIMARY KEY (user_id, chest_no)
);
REVOKE ALL ON private.tl213_more_practice_chests FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.tl213_more_practice_status(p_uid uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public', 'private', 'pg_temp'
AS $$
  SELECT jsonb_build_object(
    'answered', (SELECT count(*) FROM private.tl213_more_practice_answers a WHERE a.user_id = p_uid),
    'progress', (SELECT count(*) % 5 FROM private.tl213_more_practice_answers a WHERE a.user_id = p_uid),
    'needed', 5,
    'chests_unopened', (SELECT count(*) FROM private.tl213_more_practice_chests c WHERE c.user_id = p_uid AND c.opened_at IS NULL),
    'chests_total', (SELECT count(*) FROM private.tl213_more_practice_chests c WHERE c.user_id = p_uid)
  );
$$;

CREATE OR REPLACE FUNCTION private.tl213_more_practice_note(p_uid uuid, p_day date, p_qid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'private', 'pg_temp'
AS $$
DECLARE
  v_n int;
  v_k int;
BEGIN
  INSERT INTO private.tl213_more_practice_answers (user_id, day, question_id)
  VALUES (p_uid, p_day, p_qid)
  ON CONFLICT DO NOTHING;
  SELECT count(*) INTO v_n FROM private.tl213_more_practice_answers WHERE user_id = p_uid;
  FOR v_k IN 1..(v_n / 5) LOOP
    INSERT INTO private.tl213_more_practice_chests (user_id, chest_no)
    VALUES (p_uid, v_k)
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.tl85_answer_question(p_question_id text, p_answer jsonb DEFAULT '{}'::jsonb, p_is_review boolean DEFAULT false, p_client_correct boolean DEFAULT false, p_source text DEFAULT NULL)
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

  -- T-213: count this answer toward the 想多练 chest only when the client says it was made there.
  if coalesce(p_source, '') = 'more_practice' and not coalesce(p_is_review, false) then
    perform private.tl213_more_practice_note(uid, v_day, v_qid);
  end if;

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
      'level', prof.level, 'level_window', prof.level_window) || case when coalesce(p_source, '') = 'more_practice' and not coalesce(p_is_review, false) then jsonb_build_object('more_practice', private.tl213_more_practice_status(uid)) else '{}'::jsonb end;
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
    'pet', case when rec.id is null then null else private.pet_snapshot(rec) end, 'skill', v_sk) || case when coalesce(p_source, '') = 'more_practice' and not coalesce(p_is_review, false) then jsonb_build_object('more_practice', private.tl213_more_practice_status(uid)) else '{}'::jsonb end;
end $function$;

-- Replace the old 4-argument function so existing calls (which omit p_source) resolve to the new one.
DROP FUNCTION IF EXISTS public.tl85_answer_question(text, jsonb, boolean, boolean);
REVOKE ALL ON FUNCTION public.tl85_answer_question(text, jsonb, boolean, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tl85_answer_question(text, jsonb, boolean, boolean, text) TO authenticated, service_role;

-- Chest status for the 「想多练」 view.
CREATE OR REPLACE FUNCTION public.tl213_more_practice_bonus_status()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'private', 'pg_temp'
AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION '未登录'; END IF;
  RETURN private.tl213_more_practice_status(uid);
END $$;
REVOKE ALL ON FUNCTION public.tl213_more_practice_bonus_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tl213_more_practice_bonus_status() TO authenticated;

-- Open the oldest unopened chest. Amount is chosen here on the server; each chest pays once.
CREATE OR REPLACE FUNCTION public.tl213_more_practice_open_chest()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'private', 'pg_temp'
AS $$
DECLARE
  uid uuid := auth.uid();
  v_no int;
  v_amount int;
  v_awarded int := 0;
  v_points int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION '未登录'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = uid FOR UPDATE;
  SELECT chest_no INTO v_no FROM private.tl213_more_practice_chests
   WHERE user_id = uid AND opened_at IS NULL
   ORDER BY chest_no LIMIT 1
   FOR UPDATE;
  IF v_no IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'no_chest') || private.tl213_more_practice_status(uid);
  END IF;
  v_amount := 3 + floor(random() * 8)::int;
  UPDATE private.tl213_more_practice_chests
     SET amount = v_amount, opened_at = now()
   WHERE user_id = uid AND chest_no = v_no AND opened_at IS NULL;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'no_chest') || private.tl213_more_practice_status(uid);
  END IF;
  v_awarded := private.award_points(uid, v_amount, 'more_practice_chest');
  SELECT points INTO v_points FROM public.profiles WHERE id = uid;
  RETURN jsonb_build_object('ok', true, 'chest_no', v_no, 'amount', v_amount, 'awarded', v_awarded, 'points', v_points)
    || private.tl213_more_practice_status(uid);
END $$;
REVOKE ALL ON FUNCTION public.tl213_more_practice_open_chest() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tl213_more_practice_open_chest() TO authenticated;
