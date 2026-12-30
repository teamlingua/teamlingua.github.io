-- Optional check-in time slots and leaving rooms.
ALTER TABLE public.ci_rooms ALTER COLUMN time_slot DROP NOT NULL;
ALTER TABLE public.ci_rooms ALTER COLUMN time_slot SET DEFAULT NULL;
UPDATE public.ci_rooms SET time_slot=NULL WHERE goal_type <> 'early_rise' AND time_slot IS NOT NULL;


CREATE OR REPLACE FUNCTION private.ci_guard_deposit_room()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if tg_op='DELETE' then
   if exists(select 1 from public.ci_deposit_pools where room_id=old.id) then
     raise exception 'deposit room must be retained';
   end if;
   return old;
 end if;
 if old.deposit_coins > 0 or new.deposit_coins <> old.deposit_coins then
   if (new.deposit_coins,new.creator_id,new.goal_type,new.goal_config,new.duration_days,
       new.start_date,new.end_date,new.room_mode,new.join_policy,new.status)
      is distinct from
      (old.deposit_coins,old.creator_id,old.goal_type,old.goal_config,old.duration_days,
       old.start_date,old.end_date,old.room_mode,old.join_policy,old.status) then
     if old.deposit_coins=0 and new.deposit_coins>0
        and coalesce(current_setting('tl.ci_deposit_create',true),'') = old.id::text then
       return new;
     end if;
     -- Allow the server-side leave operation to archive an empty deposit room.
     if new.status='archived' and old.status='active'
        and coalesce(current_setting('tl.ci_close_empty_room',true),'')=old.id::text
        and (to_jsonb(new)-'status')=(to_jsonb(old)-'status') then
       return new;
     end if;
     raise exception 'deposit room rules cannot be changed';
   end if;
 end if;
 return new;
end;
$function$;

CREATE OR REPLACE FUNCTION private.ci_settle_deposit_room(p_room uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 r public.ci_rooms;
 pool public.ci_deposit_pools;
 d public.ci_deposits;
 before_pts integer;
 after_pts integer;
 refunded integer := 0;
 prev_exempt text;
 burned integer := 0;
begin
 select * into r from public.ci_rooms where id=p_room for update;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 select * into pool from public.ci_deposit_pools where room_id=p_room for update;
 if not found then return jsonb_build_object('ok',false,'reason','no_deposit'); end if;
 if pool.status='settled' then
   return jsonb_build_object('ok',true,'already',true,'refunded',pool.total_refunded,'burned',pool.total_burned);
 end if;
 if private.auckland_today() <= r.end_date then
   return jsonb_build_object('ok',false,'reason','season_not_ended');
 end if;

 -- Lock balances in a stable order.
 perform 1 from public.profiles p
  where p.id in (select x.user_id from public.ci_deposits x where x.room_id=p_room)
  order by p.id for update;

 for d in select * from public.ci_deposits where room_id=p_room order by user_id for update loop
   if d.status='burned' and d.quit_at is not null then
     burned := burned+d.burned_amount;
     continue;
   end if;
   if d.status <> 'held' then raise exception 'inconsistent deposit state'; end if;
   if private.ci_deposit_failed(p_room,d.user_id,r.end_date)
      or not exists(select 1 from public.ci_room_members m where m.room_id=p_room and m.user_id=d.user_id) then
     -- Stake was already debited. Record destruction without debiting the wallet twice.
     select coalesce(points,0) into after_pts from public.profiles where id=d.user_id;
     insert into private.town_coin_ledger(user_id,amount,source,balance_after)
       values(d.user_id,0,'checkin_deposit_burned:'||d.amount,after_pts);
     insert into private.points_award_log(target_id,amount,source,awarded)
       values(d.user_id,-d.amount,'checkin_deposit_burned',0);
     update public.ci_deposits set status='burned',burned_amount=d.amount,settled_at=now()
       where room_id=p_room and user_id=d.user_id;
     burned := burned+d.amount;
   else
     select coalesce(points,0) into before_pts from public.profiles where id=d.user_id;
     prev_exempt := coalesce(current_setting('tl.points_actor_exempt',true),'');
     perform set_config('tl.points_actor_exempt','on',true);
     update public.profiles set points=coalesce(points,0)+d.amount,updated_at=now()
       where id=d.user_id returning points into after_pts;
     perform set_config('tl.points_actor_exempt',prev_exempt,true);
     if after_pts is distinct from before_pts+d.amount then
       raise exception 'ci_deposit_refund_blocked';
     end if;
     perform private.town_coin_ledger_add(d.user_id,d.amount,'checkin_deposit_refund');
     update public.ci_deposits set status='refunded',refund_amount=d.amount,settled_at=now()
       where room_id=p_room and user_id=d.user_id;
     refunded := refunded+d.amount;
   end if;
 end loop;

 if refunded+burned <> pool.total_staked then raise exception 'deposit settlement mismatch'; end if;
 update public.ci_deposit_pools set status='settled',total_refunded=refunded,
   total_burned=burned,settled_at=now() where room_id=p_room;
 return jsonb_build_object('ok',true,'already',false,'refunded',refunded,'burned',burned);
end;
$function$;

CREATE OR REPLACE FUNCTION public.ci_create_room(p_title text, p_description text DEFAULT ''::text, p_goal_type text DEFAULT 'vocab'::text, p_goal_config jsonb DEFAULT '{}'::jsonb, p_duration_days integer DEFAULT 21, p_max_members integer DEFAULT 6, p_is_public boolean DEFAULT true, p_template_id text DEFAULT 'vocab'::text, p_room_mode text DEFAULT 'season'::text, p_goal_label text DEFAULT ''::text, p_time_slot text DEFAULT NULL::text, p_join_policy text DEFAULT 'mid'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_is_member boolean;
  v_active_count integer;
  v_limit integer;
  v_max_cap integer;
  v_title text := btrim(COALESCE(p_title, ''));
  v_desc text := left(btrim(COALESCE(p_description, '')), 200);
  v_label text := left(btrim(COALESCE(p_goal_label, '')), 60);
  v_slot text := CASE WHEN p_time_slot IN ('早晨', '午间', '晚上') THEN p_time_slot ELSE NULL END;
  v_policy text := CASE WHEN p_join_policy IN ('anytime', 'mid', 'locked') THEN p_join_policy ELSE 'mid' END;
  v_mode text := CASE WHEN v_policy = 'anytime' OR p_room_mode = 'habit' THEN 'habit' ELSE 'season' END;
  v_cfg jsonb := COALESCE(p_goal_config, '{}'::jsonb);
  v_clean_cfg jsonb := '{}'::jsonb;
  v_code text;
  v_room public.ci_rooms;
  v_target_time text;
  v_n integer;
  v_lvl text;
  v_end date;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  IF char_length(v_title) < 2 OR char_length(v_title) > 40 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_title');
  END IF;

  IF p_goal_type NOT IN ('early_rise', 'vocab', 'practice', 'reading', 'listening', 'exercise') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_goal_type');
  END IF;

  IF p_duration_days NOT IN (7, 21, 30) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_duration');
  END IF;

  IF p_goal_type = 'exercise' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'coming_soon');
  END IF;

  v_is_member := public.is_member();
  v_limit := CASE WHEN v_is_member THEN 5 ELSE 1 END;
  v_max_cap := CASE WHEN v_is_member THEN 50 ELSE 20 END;

  SELECT count(*) INTO v_active_count
  FROM public.ci_rooms
  WHERE creator_id = v_uid AND status = 'active' AND end_date >= v_today
    AND EXISTS (SELECT 1 FROM public.ci_room_members cm WHERE cm.room_id=ci_rooms.id AND cm.user_id=v_uid);

  IF v_active_count >= v_limit THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_limit_reached', 'limit', v_limit, 'is_member', v_is_member);
  END IF;

  IF p_goal_type = 'early_rise' THEN
    v_target_time := COALESCE(v_cfg->>'target_time', '06:30');
    IF v_target_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'invalid_target_time');
    END IF;
    v_slot := '早晨';
    v_clean_cfg := jsonb_build_object('target_time', v_target_time);
  ELSIF p_goal_type = 'vocab' THEN
    v_n := GREATEST(1, LEAST(200, COALESCE((v_cfg->>'target_words')::int, 10)));
    v_clean_cfg := jsonb_build_object('target_words', v_n, 'book_id',
      CASE
        WHEN COALESCE(v_cfg->>'book_id', v_cfg->>'book', '') IN ('daily','ielts','pte','nz','phrases') THEN COALESCE(v_cfg->>'book_id', v_cfg->>'book')
        WHEN v_title ~* '(ielts|雅思)' THEN 'ielts'
        WHEN v_title ~* 'pte' THEN 'pte'
        WHEN v_title ~* '(日常|daily)' THEN 'daily'
        WHEN v_title ~ '新西兰' THEN 'nz'
        WHEN v_title ~ '短语' THEN 'phrases'
        WHEN v_label ~* '(ielts|雅思)' THEN 'ielts'
        WHEN v_label ~* 'pte' THEN 'pte'
        ELSE 'daily'
      END);
  ELSIF p_goal_type = 'practice' THEN
    v_n := GREATEST(1, LEAST(100, COALESCE((v_cfg->>'target_count')::int, 5)));
    v_clean_cfg := jsonb_build_object('target_count', v_n);
  ELSIF p_goal_type = 'listening' THEN
    v_n := 5;
    IF COALESCE(v_cfg->>'target_count','') ~ '^[0-9]{1,3}$' THEN
      v_n := GREATEST(1, LEAST(100,(v_cfg->>'target_count')::int));
    END IF;
    v_clean_cfg := jsonb_build_object('target_count',v_n);
  ELSIF p_goal_type = 'reading' THEN
    v_lvl := upper(COALESCE(v_cfg->>'level', 'A2'));
    IF v_lvl NOT IN ('A1', 'A2', 'B1', 'B2', 'ANY') THEN v_lvl := 'A2'; END IF;
    v_clean_cfg := jsonb_build_object('level', v_lvl);
  ELSE
    v_clean_cfg := v_cfg;
  END IF;

  v_n := GREATEST(2, LEAST(v_max_cap, COALESCE(p_max_members, CASE WHEN v_is_member THEN 12 ELSE 6 END)));
  v_end := CASE WHEN v_mode = 'habit' THEN v_today + 3650 ELSE v_today + (p_duration_days - 1) END;
  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.ci_rooms (
    creator_id, title, description, goal_type, goal_config,
    duration_days, start_date, end_date, max_members, is_public, invite_code, status,
    template_id, room_mode, goal_label, time_slot, join_policy
  )
  VALUES (
    v_uid, v_title, v_desc, p_goal_type, v_clean_cfg,
    p_duration_days, v_today, v_end, v_n, COALESCE(p_is_public, true), v_code, 'active',
    left(btrim(COALESCE(p_template_id, p_goal_type)), 40), v_mode, v_label, v_slot, v_policy
  )
  RETURNING * INTO v_room;

  INSERT INTO public.ci_room_members (room_id, user_id)
  VALUES (v_room.id, v_uid)
  ON CONFLICT DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'room', CASE WHEN v_room.is_public THEN to_jsonb(v_room) || jsonb_build_object('invite_code', NULL) ELSE to_jsonb(v_room) END);
END;
$function$;

CREATE OR REPLACE FUNCTION public.ci_create_deposit_room(p_title text, p_description text DEFAULT ''::text, p_goal_type text DEFAULT 'vocab'::text, p_goal_config jsonb DEFAULT '{}'::jsonb, p_duration_days integer DEFAULT 21, p_max_members integer DEFAULT 6, p_is_public boolean DEFAULT true, p_template_id text DEFAULT 'vocab'::text, p_room_mode text DEFAULT 'season'::text, p_goal_label text DEFAULT ''::text, p_time_slot text DEFAULT NULL::text, p_join_policy text DEFAULT 'mid'::text, p_deposit integer DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_uid uuid := (select auth.uid());
 v_res jsonb;
 v_debit jsonb;
 v_room uuid;
 v_reason text;
begin
 if v_uid is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 if p_deposit is null or p_deposit not in (0,20,50,100) then
   return jsonb_build_object('ok',false,'reason','invalid_deposit');
 end if;
 if p_deposit > 0 then
   if coalesce(p_duration_days,0) <> 21 or coalesce(p_join_policy,'mid')='anytime' then
     return jsonb_build_object('ok',false,'reason','deposit_season_only');
   end if;
   if p_goal_type = 'exercise' then
     return jsonb_build_object('ok',false,'reason','coming_soon');
   end if;
 end if;
 begin
   v_res := public.ci_create_room(
     p_title=>p_title,p_description=>p_description,p_goal_type=>p_goal_type,
     p_goal_config=>p_goal_config,p_duration_days=>p_duration_days,p_max_members=>p_max_members,
     p_is_public=>p_is_public,p_template_id=>p_template_id,p_room_mode=>p_room_mode,
     p_goal_label=>p_goal_label,p_time_slot=>p_time_slot,p_join_policy=>p_join_policy);
   if coalesce((v_res->>'ok')::boolean,false) and p_deposit>0 then
     v_room := (v_res->'room'->>'id')::uuid;
     perform set_config('tl.ci_deposit_create',v_room::text,true);
     update public.ci_rooms set deposit_coins=p_deposit where id=v_room;
     perform set_config('tl.ci_deposit_create','',true);
     insert into public.ci_deposit_pools(room_id,stake) values(v_room,p_deposit);
     v_debit := private.ci_take_deposit(v_room,v_uid);
     if not coalesce((v_debit->>'ok')::boolean,false) then
       v_reason := v_debit->>'reason';
       raise exception 'ci_create_deposit_failed';
     end if;
     v_res := jsonb_set(v_res,'{room,deposit_coins}',to_jsonb(p_deposit));
   end if;
 exception when others then
   if sqlerrm='ci_create_deposit_failed' then
     return jsonb_build_object('ok',false,'reason',v_reason,'required',p_deposit);
   elsif sqlerrm='ci_deposit_debit_blocked' then
     return jsonb_build_object('ok',false,'reason','points_blocked');
   else
     raise;
   end if;
 end;
 return v_res;
end;
$function$;

CREATE OR REPLACE FUNCTION public.ci_submit_checkin(p_room_id uuid, p_note text DEFAULT ''::text, p_tz_offset_min integer DEFAULT '-780'::integer, p_is_makeup boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_today date := private.auckland_today();
  v_target_day date := CASE WHEN COALESCE(p_is_makeup, false) THEN v_today - 1 ELSE v_today END;
  v_room public.ci_rooms;
  v_mem public.ci_room_members;
  v_note text := left(btrim(COALESCE(p_note, '')), 200);
  v_proof jsonb := '{}'::jsonb;
  v_tz integer := GREATEST(-840, LEAST(840, COALESCE(p_tz_offset_min, -780)));
  v_local_ts timestamp;
  v_local_min integer;
  v_target_time text;
  v_target_min integer;
  v_diff integer;
  v_cnt integer;
  v_target integer;
  v_pk integer;
  v_sub record;
  v_ins boolean := false;
  v_new_streak integer;
  v_new_best integer;
  v_coins_today integer;
  v_cap_left integer;
  v_base_coins integer;
  v_bonus_req integer := 0;
  v_req_coins integer;
  v_before_pts integer;
  v_after_pts integer;
  v_actual_awarded integer := 0;
  v_badge_7_new boolean := false;
  v_badge_21_new boolean := false;
  v_is_member boolean;
  v_makeups_week integer;
  v_makeup_limit integer;
  v_blocked boolean := false;
  v_block_reason text;
  v_team_req integer := 0;
  v_team_paid integer := 0;
  v_base_paid integer := 0;
  v_team_before integer;
  v_seeds integer := 0;
  v_feed integer := 0;
  v_seeds_today integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  END IF;

  SELECT * INTO v_room FROM public.ci_rooms WHERE id = p_room_id;
  IF v_room.id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_not_found');
  END IF;

  IF v_room.status <> 'active' OR v_room.end_date < v_today THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'room_ended');
  END IF;

  IF v_room.goal_type = 'exercise' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'coming_soon');
  END IF;

  SELECT * INTO v_mem FROM public.ci_room_members
  WHERE room_id = p_room_id AND user_id = v_uid FOR UPDATE;

  IF v_mem.user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_a_member');
  END IF;

  IF EXISTS (SELECT 1 FROM public.ci_checkins WHERE room_id = p_room_id AND user_id = v_uid AND day = v_target_day) THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'streak', v_mem.current_streak, 'coins_awarded', 0);
  END IF;

  IF NOT COALESCE(p_is_makeup, false) AND v_room.goal_type <> 'early_rise' AND v_room.time_slot IS NOT NULL THEN
    v_local_ts := now() AT TIME ZONE 'Pacific/Auckland';
    v_local_min := EXTRACT(HOUR FROM v_local_ts)::int * 60 + EXTRACT(MINUTE FROM v_local_ts)::int;
    IF NOT (
      (v_room.time_slot = '早晨' AND v_local_min >= 300 AND v_local_min < 660)
      OR (v_room.time_slot = '午间' AND v_local_min >= 660 AND v_local_min < 840)
      OR (v_room.time_slot = '晚上' AND v_local_min >= 1080 AND v_local_min < 1440)
    ) THEN
      RETURN jsonb_build_object('ok',false,'reason','outside_time_slot','time_slot',v_room.time_slot,
        'local_time',to_char(v_local_ts,'HH24:MI'),
        'window',CASE v_room.time_slot WHEN '早晨' THEN '05:00–11:00' WHEN '午间' THEN '11:00–14:00' WHEN '晚上' THEN '18:00–24:00' ELSE '' END);
    END IF;
  END IF;

  IF COALESCE(p_is_makeup, false) THEN
    IF v_target_day < v_room.start_date THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'before_room_start');
    END IF;
    v_is_member := public.is_member();
    v_makeup_limit := CASE WHEN v_is_member THEN 3 ELSE 1 END;
    SELECT count(*)::int INTO v_makeups_week
    FROM public.ci_checkins
    WHERE user_id = v_uid
      AND is_makeup = true
      AND (created_at AT TIME ZONE 'Pacific/Auckland')::date >= (v_today - 6);
    IF v_makeups_week >= v_makeup_limit THEN
      RETURN jsonb_build_object('ok', false, 'reason', 'makeup_limit_reached', 'limit', v_makeup_limit);
    END IF;
    v_proof := jsonb_build_object('makeup_for', v_target_day);
  ELSE
    IF v_room.goal_type = 'early_rise' THEN
      v_target_time := COALESCE(v_room.goal_config->>'target_time', '06:30');
      v_target_min := split_part(v_target_time, ':', 1)::int * 60 + split_part(v_target_time, ':', 2)::int;
      v_local_ts := (now() AT TIME ZONE 'UTC') - make_interval(mins => v_tz);
      v_local_min := EXTRACT(HOUR FROM v_local_ts)::int * 60 + EXTRACT(MINUTE FROM v_local_ts)::int;
      v_diff := abs(v_local_min - v_target_min);
      IF v_diff > 720 THEN v_diff := 1440 - v_diff; END IF;
      IF v_diff > 30 THEN
        RETURN jsonb_build_object(
          'ok', false, 'reason', 'outside_window',
          'target_time', v_target_time,
          'local_time', to_char(v_local_ts, 'HH24:MI'),
          'diff_minutes', v_diff
        );
      END IF;
      v_proof := jsonb_build_object('target_time', v_target_time, 'local_time', to_char(v_local_ts, 'HH24:MI'), 'diff_minutes', v_diff);

    ELSIF v_room.goal_type = 'vocab' THEN
      v_target := GREATEST(1, COALESCE((v_room.goal_config->>'target_words')::int, 10));
      SELECT count(DISTINCT item_key) INTO v_cnt FROM public.wb_review_log WHERE user_id = v_uid AND day = v_today;
      IF v_cnt < v_target THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_enough', 'current', v_cnt, 'target', v_target);
      END IF;
      v_proof := jsonb_build_object('words_today', v_cnt, 'target_words', v_target);

    ELSIF v_room.goal_type = 'practice' THEN
      v_target := GREATEST(1, COALESCE((v_room.goal_config->>'target_count')::int, 5));
      SELECT count(*) INTO v_cnt FROM public.daily_question_answers WHERE user_id = v_uid AND day = v_today;
      SELECT count(*) INTO v_pk FROM public.pk_attempts a JOIN public.pk_players p ON p.id = a.player
        WHERE p.user_id = v_uid AND (a.created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;
      IF v_cnt < v_target AND v_pk < 1 THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'not_enough', 'current', v_cnt, 'target', v_target, 'pk_games', v_pk);
      END IF;
      v_proof := jsonb_build_object('practice_answers', v_cnt, 'target_count', v_target, 'pk_games', v_pk);

    ELSIF v_room.goal_type = 'listening' THEN
      v_target := 5;
      IF COALESCE(v_room.goal_config->>'target_count','') ~ '^[0-9]{1,3}$' THEN
        v_target := GREATEST(1, LEAST(100,(v_room.goal_config->>'target_count')::int));
      END IF;
      SELECT count(DISTINCT a.question_id)::int INTO v_cnt
        FROM public.daily_question_answers a
       WHERE a.user_id = v_uid AND a.day = v_today AND a.question_id NOT LIKE 'review:%'
         AND (private.tl85_resolve_question(a.question_id, v_uid)->>'skill') IN ('listening','dictation','speaking');
      IF v_cnt < v_target THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'listening_not_done', 'current', v_cnt, 'target', v_target);
      END IF;
      v_proof := jsonb_build_object('listening_speaking_answers', v_cnt, 'target_count', v_target);

    ELSIF v_room.goal_type = 'reading' THEN
      SELECT id, article_id, correct_count, ai_score INTO v_sub
      FROM public.ci_reading_submissions
      WHERE user_id = v_uid AND day = v_today AND passed = true
      ORDER BY created_at DESC LIMIT 1;
      IF v_sub.id IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'reading_not_done');
      END IF;
      v_proof := jsonb_build_object('submission_id', v_sub.id, 'article_id', v_sub.article_id, 'correct_count', v_sub.correct_count, 'ai_score', v_sub.ai_score);
    END IF;
  END IF;

  IF COALESCE(p_is_makeup, false) THEN
    v_new_streak := COALESCE(v_mem.current_streak, 0) + 1;
  ELSIF v_mem.last_checkin_day IS NOT DISTINCT FROM (v_today - 1) THEN
    v_new_streak := COALESCE(v_mem.current_streak, 0) + 1;
  ELSE
    v_new_streak := 1;
  END IF;
  v_new_best := GREATEST(COALESCE(v_mem.best_streak, 0), v_new_streak);

  v_base_coins := CASE
    WHEN v_room.goal_type = 'early_rise' THEN 5
    WHEN v_room.goal_type = 'practice' THEN 8
    ELSE 6
  END;
  v_is_member := COALESCE(public.is_member(), false);
  IF v_is_member THEN
    v_base_coins := v_base_coins * 2;
  END IF;
  IF COALESCE(p_is_makeup, false) THEN
    v_base_coins := floor(v_base_coins / 2.0)::int;
  END IF;

  IF NOT COALESCE(p_is_makeup, false) THEN
    IF v_new_streak >= 7 AND v_mem.badge_7_at IS NULL THEN
      v_badge_7_new := true;
      v_bonus_req := v_bonus_req + 2;
    END IF;
    IF v_new_streak >= 21 AND v_mem.badge_21_at IS NULL THEN
      v_badge_21_new := true;
      v_bonus_req := v_bonus_req + 2;
    END IF;
  END IF;

  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  v_blocked := private.is_points_blocked(v_uid);
  IF v_blocked THEN
    SELECT s.reason INTO v_block_reason FROM private.points_account_status s WHERE s.user_id = v_uid;
  END IF;

  IF NOT COALESCE(p_is_makeup, false)
     AND EXISTS (SELECT 1 FROM public.ci_room_members tm WHERE tm.room_id = p_room_id AND tm.user_id <> v_uid)
     AND NOT EXISTS (
       SELECT 1 FROM public.ci_room_members tm
       WHERE tm.room_id = p_room_id AND tm.user_id <> v_uid
         AND NOT EXISTS (SELECT 1 FROM public.ci_checkins tc WHERE tc.room_id = tm.room_id AND tc.user_id = tm.user_id AND tc.day = v_today)
     ) THEN
    v_team_req := 3;
  END IF;

  SELECT COALESCE(sum(coins_awarded), 0)::int INTO v_coins_today
  FROM public.ci_checkins
  WHERE user_id = v_uid
    AND (created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;

  v_cap_left := GREATEST(0, (CASE WHEN v_is_member THEN 60 ELSE 30 END) - v_coins_today);
  v_req_coins := LEAST(v_base_coins + v_team_req + v_bonus_req, v_cap_left);
  IF v_blocked THEN v_req_coins := 0; END IF;

  SELECT COALESCE(points, 0) INTO v_before_pts FROM public.profiles WHERE id = v_uid FOR UPDATE;

  IF v_req_coins > 0 THEN
    PERFORM private.award_points(
      v_uid,
      LEAST(v_base_coins, v_req_coins),
      CASE WHEN COALESCE(p_is_makeup, false) THEN 'checkin_makeup' ELSE 'checkin_room' END,
      NULL
    );
    SELECT COALESCE(points, 0) INTO v_team_before FROM public.profiles WHERE id = v_uid;
    v_team_paid := LEAST(v_team_req, GREATEST(0, v_req_coins - v_base_coins));
    IF v_team_paid > 0 THEN
      PERFORM private.award_points(v_uid, v_team_paid, 'checkin_team_bonus', NULL);
    END IF;
    SELECT COALESCE(points, 0) - v_team_before INTO v_team_paid FROM public.profiles WHERE id = v_uid;
    IF v_req_coins > v_base_coins + v_team_req THEN
      PERFORM private.award_points(v_uid, v_req_coins - v_base_coins - v_team_req, 'checkin_streak_bonus', NULL);
    END IF;
  END IF;

  v_seeds := 0;
  IF NOT v_blocked AND NOT COALESCE(p_is_makeup, false) THEN
    SELECT COALESCE(sum((c.proof->>'seeds_awarded')::int), 0)::int INTO v_seeds_today
      FROM public.ci_checkins c
     WHERE c.user_id = v_uid AND (c.created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;
    IF v_room.goal_type IN ('vocab','practice','reading','listening','exercise') AND v_seeds_today < 3 THEN
      v_seeds := 1;
    END IF;
    IF v_room.goal_type IN ('early_rise','exercise') THEN
      v_feed := 1;
    END IF;
  END IF;
  v_proof := v_proof || jsonb_build_object('seeds_awarded', v_seeds, 'feed_awarded', v_feed, 'team_bonus', GREATEST(0, v_team_paid));

  SELECT COALESCE(points, 0) INTO v_after_pts FROM public.profiles WHERE id = v_uid;
  v_actual_awarded := GREATEST(0, v_after_pts - v_before_pts);

  INSERT INTO public.ci_checkins (room_id, user_id, day, goal_type, note, proof, coins_awarded, is_makeup)
  VALUES (v_room.id, v_uid, v_target_day, v_room.goal_type, v_note, v_proof, v_actual_awarded, COALESCE(p_is_makeup, false))
  ON CONFLICT (room_id, user_id, day) DO NOTHING
  RETURNING true INTO v_ins;

  IF NOT COALESCE(v_ins, false) THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'streak', v_mem.current_streak, 'coins_awarded', 0);
  END IF;

  IF v_seeds > 0 THEN
    INSERT INTO private.town_yard_free_seeds(user_id, qty) VALUES (v_uid, v_seeds)
    ON CONFLICT (user_id) DO UPDATE SET qty = private.town_yard_free_seeds.qty + EXCLUDED.qty;
  END IF;
  IF v_feed > 0 THEN
    INSERT INTO public.town_inventory(user_id, item_key, qty, vip_only) VALUES (v_uid, 'checkin_feed', v_feed, false)
    ON CONFLICT (user_id, item_key) DO UPDATE SET qty = public.town_inventory.qty + EXCLUDED.qty;
  END IF;

  UPDATE public.ci_room_members
  SET current_streak = v_new_streak,
      best_streak = v_new_best,
      total_checkins = COALESCE(total_checkins, 0) + 1,
      last_checkin_day = GREATEST(COALESCE(last_checkin_day, v_target_day), v_target_day),
      badge_7_at = CASE WHEN v_badge_7_new THEN now() ELSE badge_7_at END,
      badge_21_at = CASE WHEN v_badge_21_new THEN now() ELSE badge_21_at END
  WHERE room_id = p_room_id AND user_id = v_uid;

  RETURN jsonb_build_object(
    'ok', true,
    'already', false,
    'is_makeup', COALESCE(p_is_makeup, false),
    'streak', v_new_streak,
    'best_streak', v_new_best,
    'coins_awarded', v_actual_awarded,
    'capped_coins', CASE WHEN v_blocked THEN 0 ELSE GREATEST(0, (v_base_coins + v_team_req + v_bonus_req) - v_req_coins) END,
    'streak_bonus', LEAST(v_bonus_req, GREATEST(0, v_actual_awarded - v_base_coins - v_team_paid)),
    'team_bonus', v_team_paid,
    'seeds_awarded', v_seeds,
    'seed_limit_reached', (NOT v_blocked AND v_room.goal_type IN ('vocab','practice','reading','listening','exercise') AND NOT COALESCE(p_is_makeup,false) AND v_seeds = 0),
    'feed_awarded', v_feed,
    'points_blocked', v_blocked,
    'points_blocked_reason', v_block_reason,
    'base_coins_requested', v_base_coins,
    'is_member', v_is_member,
    'coins_earned_today', v_coins_today + v_actual_awarded,
    'daily_coin_cap', CASE WHEN v_is_member THEN 60 ELSE 30 END,
    'proof', v_proof,
    'points', v_after_pts
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.ci_get_leave_info(p_room_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare u uuid:=(select auth.uid()); r public.ci_rooms; loss integer:=0;
begin
 if u is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 select * into r from public.ci_rooms where id=p_room_id;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if not exists(select 1 from public.ci_room_members where room_id=p_room_id and user_id=u) then
   return jsonb_build_object('ok',false,'reason','not_a_member');
 end if;
 if private.auckland_today()<=r.end_date then
   select coalesce(d.amount,0) into loss from public.ci_deposits d
    where d.room_id=p_room_id and d.user_id=u and d.status='held';
 end if;
 return jsonb_build_object('ok',true,'deposit',coalesce(loss,0));
end;
$function$;

CREATE OR REPLACE FUNCTION public.ci_leave_room(p_room_id uuid, p_confirmed_deposit integer DEFAULT 0)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare
 u uuid:=(select auth.uid());
 r public.ci_rooms;
 d public.ci_deposits;
 loss integer:=0;
 bal integer;
 closed boolean:=false;
begin
 if u is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 select * into r from public.ci_rooms where id=p_room_id for update;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 if not exists(select 1 from public.ci_room_members where room_id=p_room_id and user_id=u) then
   return jsonb_build_object('ok',true,'already',true,'burned',0,'closed',r.status='archived');
 end if;

 select * into d from public.ci_deposits where room_id=p_room_id and user_id=u for update;
 if found and d.status='held' and private.auckland_today()<=r.end_date then
   loss:=d.amount;
 end if;
 if loss<>coalesce(p_confirmed_deposit,0) then
   return jsonb_build_object('ok',false,'reason','deposit_changed','deposit',loss);
 end if;

 delete from public.ci_room_members where room_id=p_room_id and user_id=u;

 if loss>0 then
   select coalesce(points,0) into bal from public.profiles where id=u for update;
   -- The stake was already debited. Use the same burn records as season settlement.
   insert into private.town_coin_ledger(user_id,amount,source,balance_after)
     values(u,0,'checkin_deposit_burned:'||loss,bal);
   insert into private.points_award_log(target_id,amount,source,awarded)
     values(u,-loss,'checkin_deposit_burned',0);
   update public.ci_deposits set quit_at=coalesce(quit_at,now()),status='burned',
     burned_amount=loss,settled_at=now()
    where room_id=p_room_id and user_id=u and status='held';
   update public.ci_deposit_pools set total_burned=total_burned+loss where room_id=p_room_id;
 end if;

 delete from public.ci_room_reservations where room_id=p_room_id and user_id=u;
 delete from public.ci_nudges where room_id=p_room_id and (from_user_id=u or to_user_id=u);

 if not exists(select 1 from public.ci_room_members where room_id=p_room_id) then
   perform set_config('tl.ci_close_empty_room',p_room_id::text,true);
   update public.ci_rooms set status='archived' where id=p_room_id;
   perform set_config('tl.ci_close_empty_room','',true);
   delete from public.ci_room_reservations where room_id=p_room_id;
   delete from public.ci_nudges where room_id=p_room_id;
   update public.ci_deposit_pools p set status='settled',settled_at=now()
    where p.room_id=p_room_id and p.status='held'
      and not exists(select 1 from public.ci_deposits x where x.room_id=p_room_id and x.status='held');
   closed:=true;
 end if;
 return jsonb_build_object('ok',true,'already',false,'burned',loss,'closed',closed);
end;
$function$;

-- Keep the previously deployed deposit-only endpoint working with the same rules.
CREATE OR REPLACE FUNCTION public.ci_leave_deposit_room(p_room_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
declare info jsonb;
begin
 if (select auth.uid()) is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 perform 1 from public.ci_rooms where id=p_room_id and deposit_coins>0 for update;
 if not found then return jsonb_build_object('ok',false,'reason','room_not_found'); end if;
 info:=public.ci_get_leave_info(p_room_id);
 if not coalesce((info->>'ok')::boolean,false) then
   if info->>'reason'='not_a_member' then return public.ci_leave_room(p_room_id,0); end if;
   return info;
 end if;
 return public.ci_leave_room(p_room_id,(info->>'deposit')::integer);
end;
$function$;

REVOKE ALL ON FUNCTION public.ci_get_leave_info(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.ci_leave_room(uuid,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ci_get_leave_info(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ci_leave_room(uuid,integer) TO authenticated;
