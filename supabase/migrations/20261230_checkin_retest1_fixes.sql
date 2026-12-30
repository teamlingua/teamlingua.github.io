CREATE OR REPLACE FUNCTION public.town_coin_history()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_points integer := 0;
  v_rows jsonb;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;

  WITH ev AS (
    SELECT g.created_at AS at, g.source, g.amount, g.balance_after AS balance, lpad(g.id::text,20,'0') AS id, 'ledger'::text AS kind
      FROM private.town_coin_ledger g
     WHERE g.user_id = v_uid AND COALESCE(g.amount, 0) <> 0
    UNION ALL
    SELECT l.created_at, COALESCE(l.source, 'award'), l.awarded, (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='award' AND b.record_id=l.id::text), lpad(l.id::text,20,'0'), 'award'
      FROM private.points_award_log l
     WHERE l.target_id = v_uid AND COALESCE(l.awarded, 0) <> 0
    UNION ALL
    SELECT s.created_at, 'spend_' || COALESCE(s.kind, 'shop'), -ABS(COALESCE(s.amount, 0)), (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='spend' AND b.record_id=s.id::text), lpad(s.id::text,20,'0'), 'spend'
      FROM public.tl86_spend_log s
     WHERE s.user_id = v_uid AND COALESCE(s.amount, 0) <> 0
    UNION ALL
    SELECT o.fulfilled_at, 'neighbor_order', COALESCE(o.paid_coins, 0), NULL::integer, o.day::text || ':' || lpad(o.slot::text,5,'0'), 'neighbor'
      FROM private.town_neighbor_orders o
     WHERE o.user_id = v_uid AND o.fulfilled_at IS NOT NULL AND COALESCE(o.paid_coins, 0) <> 0
       AND NOT EXISTS (
         SELECT 1 FROM private.town_coin_ledger g
          WHERE g.user_id = v_uid AND g.source = 'neighbor_order'
            AND g.created_at BETWEEN o.fulfilled_at - interval '2 seconds' AND o.fulfilled_at + interval '2 seconds'
       )
    UNION ALL
    SELECT i.created_at, 'yard_buy', -ABS(i.paid_price), (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='item' AND b.record_id=i.id::text), i.id::text, 'item'
      FROM public.town_yard_items i
     WHERE i.user_id = v_uid AND COALESCE(i.paid_price, 0) > 0
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'at', at, 'source', source, 'amount', amount, 'balance', balance, 'id', id, 'kind', kind
    ) ORDER BY at DESC, id COLLATE "C" DESC, kind COLLATE "C" DESC), '[]'::jsonb)
    INTO v_rows
    FROM (SELECT * FROM ev ORDER BY at DESC, id COLLATE "C" DESC, kind COLLATE "C" DESC LIMIT 40) x;

  RETURN jsonb_build_object('ok', true, 'points', v_points, 'rows', v_rows);
END;
$function$
;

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

  IF v_room.goal_type IN ('listening', 'exercise') THEN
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
    IF v_room.goal_type IN ('vocab','practice','reading','exercise') AND v_seeds_today < 3 THEN
      v_seeds := 1;
    END IF;
    IF v_room.goal_type IN ('early_rise','listening','exercise') THEN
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
    'seed_limit_reached', (NOT v_blocked AND v_room.goal_type IN ('vocab','practice','reading','exercise') AND NOT COALESCE(p_is_makeup,false) AND v_seeds = 0),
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
$function$
;

CREATE OR REPLACE FUNCTION public.ci_deposit_overview()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid := (select auth.uid());
begin
 return jsonb_build_object(
  'rooms',coalesce((
    select jsonb_object_agg(r.id::text,jsonb_build_object(
      'stake',r.deposit_coins,
      'pool',case when p.status='held' then p.total_staked else 0 end))
    from public.ci_rooms r join public.ci_deposit_pools p on p.room_id=r.id
    where r.is_public or r.creator_id=v_uid
       or exists(select 1 from public.ci_room_members m where m.room_id=r.id and m.user_id=v_uid)
  ),'{}'::jsonb),
  'history',coalesce((
    select jsonb_agg(jsonb_build_object(
      'roomId',r.id,'title',r.title,'endDate',r.end_date,'amount',d.amount,
      'status',d.status,'refund',d.refund_amount,'burned',d.burned_amount,
      'createdAt',d.created_at,'quit',d.quit_at is not null
    ) order by d.created_at desc, d.room_id desc)
    from public.ci_deposits d join public.ci_rooms r on r.id=d.room_id
    where v_uid is not null and d.user_id=v_uid
  ),'[]'::jsonb)
 );
end;
$function$
;
