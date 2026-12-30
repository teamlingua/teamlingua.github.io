-- Fix check-in rewards, team bonus, joining closed categories, and coin history.
do $m$
declare x record; f record; d text; arr jsonb;
begin
 arr := $j$[{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"  v_makeup_limit integer;\nBEGIN","new":"  v_makeup_limit integer;\n  v_blocked boolean := false;\n  v_block_reason text;\n  v_team_req integer := 0;\n  v_team_paid integer := 0;\n  v_base_paid integer := 0;\n  v_team_before integer;\n  v_seeds integer := 0;\n  v_feed integer := 0;\n  v_seeds_today integer := 0;\nBEGIN"},{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"  SELECT COALESCE(sum(coins_awarded), 0)::int INTO v_coins_today\n  FROM public.ci_checkins","new":"  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;\n  v_blocked := private.is_points_blocked(v_uid);\n  IF v_blocked THEN\n    SELECT s.reason INTO v_block_reason FROM private.points_account_status s WHERE s.user_id = v_uid;\n  END IF;\n\n  IF NOT COALESCE(p_is_makeup, false)\n     AND EXISTS (SELECT 1 FROM public.ci_room_members tm WHERE tm.room_id = p_room_id AND tm.user_id <> v_uid)\n     AND NOT EXISTS (\n       SELECT 1 FROM public.ci_room_members tm\n       WHERE tm.room_id = p_room_id AND tm.user_id <> v_uid\n         AND NOT EXISTS (SELECT 1 FROM public.ci_checkins tc WHERE tc.room_id = tm.room_id AND tc.user_id = tm.user_id AND tc.day = v_today)\n     ) THEN\n    v_team_req := 3;\n  END IF;\n\n  SELECT COALESCE(sum(coins_awarded), 0)::int INTO v_coins_today\n  FROM public.ci_checkins"},{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"  v_req_coins := LEAST(v_base_coins + v_bonus_req, v_cap_left);","new":"  v_req_coins := LEAST(v_base_coins + v_team_req + v_bonus_req, v_cap_left);\n  IF v_blocked THEN v_req_coins := 0; END IF;"},{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"  IF v_req_coins > 0 THEN\n    PERFORM private.award_points(\n      v_uid,\n      v_req_coins,\n      CASE WHEN COALESCE(p_is_makeup, false) THEN 'checkin_makeup' ELSE 'checkin_room' END,\n      NULL\n    );\n  END IF;\n\n  SELECT COALESCE(points, 0) INTO v_after_pts FROM public.profiles WHERE id = v_uid;","new":"  IF v_req_coins > 0 THEN\n    PERFORM private.award_points(\n      v_uid,\n      LEAST(v_base_coins, v_req_coins),\n      CASE WHEN COALESCE(p_is_makeup, false) THEN 'checkin_makeup' ELSE 'checkin_room' END,\n      NULL\n    );\n    SELECT COALESCE(points, 0) INTO v_team_before FROM public.profiles WHERE id = v_uid;\n    v_team_paid := LEAST(v_team_req, GREATEST(0, v_req_coins - v_base_coins));\n    IF v_team_paid > 0 THEN\n      PERFORM private.award_points(v_uid, v_team_paid, 'checkin_team_bonus', NULL);\n    END IF;\n    SELECT COALESCE(points, 0) - v_team_before INTO v_team_paid FROM public.profiles WHERE id = v_uid;\n    IF v_req_coins > v_base_coins + v_team_req THEN\n      PERFORM private.award_points(v_uid, v_req_coins - v_base_coins - v_team_req, 'checkin_streak_bonus', NULL);\n    END IF;\n  END IF;\n\n  v_seeds := 0;\n  IF NOT v_blocked AND NOT COALESCE(p_is_makeup, false) THEN\n    SELECT COALESCE(sum((c.proof->>'seeds_awarded')::int), 0)::int INTO v_seeds_today\n      FROM public.ci_checkins c\n     WHERE c.user_id = v_uid AND (c.created_at AT TIME ZONE 'Pacific/Auckland')::date = v_today;\n    IF v_room.goal_type IN ('vocab','practice','reading','exercise') AND v_seeds_today < 3 THEN\n      v_seeds := 1;\n    END IF;\n    IF v_room.goal_type IN ('early_rise','listening','exercise') THEN\n      v_feed := 1;\n    END IF;\n  END IF;\n  v_proof := v_proof || jsonb_build_object('seeds_awarded', v_seeds, 'feed_awarded', v_feed, 'team_bonus', GREATEST(0, v_team_paid));\n\n  SELECT COALESCE(points, 0) INTO v_after_pts FROM public.profiles WHERE id = v_uid;"},{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"  UPDATE public.ci_room_members\n  SET current_streak = v_new_streak,","new":"  IF v_seeds > 0 THEN\n    INSERT INTO private.town_yard_free_seeds(user_id, qty) VALUES (v_uid, v_seeds)\n    ON CONFLICT (user_id) DO UPDATE SET qty = private.town_yard_free_seeds.qty + EXCLUDED.qty;\n  END IF;\n  IF v_feed > 0 THEN\n    INSERT INTO public.town_inventory(user_id, item_key, qty, vip_only) VALUES (v_uid, 'checkin_feed', v_feed, false)\n    ON CONFLICT (user_id, item_key) DO UPDATE SET qty = public.town_inventory.qty + EXCLUDED.qty;\n  END IF;\n\n  UPDATE public.ci_room_members\n  SET current_streak = v_new_streak,"},{"fn":"public.ci_submit_checkin(uuid,text,integer,boolean)","old":"    'capped_coins', GREATEST(0, (v_base_coins + v_bonus_req) - v_req_coins),\n    'streak_bonus', CASE WHEN v_actual_awarded > v_base_coins THEN v_actual_awarded - v_base_coins ELSE 0 END,","new":"    'capped_coins', CASE WHEN v_blocked THEN 0 ELSE GREATEST(0, (v_base_coins + v_team_req + v_bonus_req) - v_req_coins) END,\n    'streak_bonus', LEAST(v_bonus_req, GREATEST(0, v_actual_awarded - v_base_coins - v_team_paid)),\n    'team_bonus', v_team_paid,\n    'seeds_awarded', v_seeds,\n    'feed_awarded', v_feed,\n    'points_blocked', v_blocked,\n    'points_blocked_reason', v_block_reason,"},{"fn":"public.ci_get_lobby_state()","old":"'seeds', 0,\n      'feed', 0,","new":"'seeds', COALESCE((SELECT fs.qty FROM private.town_yard_free_seeds fs WHERE fs.user_id = v_uid), 0),\n      'feed', COALESCE((SELECT ti.qty FROM public.town_inventory ti WHERE ti.user_id = v_uid AND ti.item_key = 'checkin_feed'), 0),\n      'pointsBlocked', CASE WHEN v_uid IS NULL THEN false ELSE private.is_points_blocked(v_uid) END,\n      'pointsBlockedReason', (SELECT ps.reason FROM private.points_account_status ps WHERE ps.user_id = v_uid AND ps.points_blocked),"},{"fn":"public.ci_join_room(uuid,text)","old":"  -- Mia's 21-day season rule: Days 1-14 joinable, Day 15+ locked","new":"  IF v_room.goal_type IN ('listening', 'exercise') THEN\n    RETURN jsonb_build_object('ok', false, 'reason', 'coming_soon');\n  END IF;\n\n  -- Mia's 21-day season rule: Days 1-14 joinable, Day 15+ locked"},{"fn":"public.notify_daily_goal_reached(uuid)","old":"    v_goal := 10;\n  END IF;","new":"    v_goal := 10;\n    PERFORM private.town_coin_ledger_add(uid, COALESCE(rec.points, 0) - v_before_goal, 'daily_goal_20');\n  END IF;"},{"fn":"public.notify_daily_goal_reached(uuid)","old":"  IF rec.daily_bonus_awarded_date IS DISTINCT FROM v_today THEN\n    UPDATE public.profiles\n       SET points = COALESCE(points, 0) + 10,","new":"  IF rec.daily_bonus_awarded_date IS DISTINCT FROM v_today THEN\n    v_before_goal := COALESCE(rec.points, 0);\n    UPDATE public.profiles\n       SET points = COALESCE(points, 0) + 10,"},{"fn":"public.notify_daily_goal_reached(uuid)","old":"  v_source_name text;\nBEGIN","new":"  v_source_name text;\n  v_before_goal integer;\n  v_log_before integer;\n  v_log_after integer;\nBEGIN"},{"fn":"public.notify_daily_goal_reached(uuid)","old":"      UPDATE public.profiles SET points = COALESCE(points, 0) + 5, updated_at = now() WHERE id = uid;\n      IF v_eff.source_user_id IS NOT NULL THEN\n        UPDATE public.profiles SET points = COALESCE(points, 0) + 5, updated_at = now() WHERE id = v_eff.source_user_id;\n      END IF;","new":"      SELECT COALESCE(points, 0) INTO v_log_before FROM public.profiles WHERE id = uid;\n      UPDATE public.profiles SET points = COALESCE(points, 0) + 5, updated_at = now() WHERE id = uid RETURNING COALESCE(points, 0) INTO v_log_after;\n      PERFORM private.town_coin_ledger_add(uid, v_log_after - v_log_before, 'roll_call_goal');\n      IF v_eff.source_user_id IS NOT NULL THEN\n        SELECT COALESCE(points, 0) INTO v_log_before FROM public.profiles WHERE id = v_eff.source_user_id;\n        UPDATE public.profiles SET points = COALESCE(points, 0) + 5, updated_at = now() WHERE id = v_eff.source_user_id RETURNING COALESCE(points, 0) INTO v_log_after;\n        PERFORM private.town_coin_ledger_add(v_eff.source_user_id, v_log_after - v_log_before, 'roll_call_goal');\n      END IF;"},{"fn":"public.notify_daily_goal_reached(uuid)","old":"              UPDATE public.profiles\n                 SET points = COALESCE(points, 0) + v_award, updated_at = now()\n               WHERE id = v_mid::uuid;\n              PERFORM set_config('tl.points_actor_exempt', '', true);","new":"              SELECT COALESCE(points, 0) INTO v_log_before FROM public.profiles WHERE id = v_mid::uuid;\n              UPDATE public.profiles\n                 SET points = COALESCE(points, 0) + v_award, updated_at = now()\n               WHERE id = v_mid::uuid RETURNING COALESCE(points, 0) INTO v_log_after;\n              PERFORM set_config('tl.points_actor_exempt', '', true);\n              PERFORM private.town_coin_ledger_add(v_mid::uuid, v_log_after - v_log_before, 'team_challenge_reward');"}]$j$::jsonb;
 for f in select distinct e.v->>'fn' fn from jsonb_array_elements(arr) e(v)
 loop
   d := pg_get_functiondef(f.fn::regprocedure);
   for x in select t.* from jsonb_array_elements(arr) with ordinality a(v,ord),
       lateral jsonb_to_record(a.v) as t(fn text,old text,new text)
       where t.fn=f.fn order by a.ord
   loop
     if position(x.old in d)=0 then raise exception 'Unexpected definition: % / %',x.fn,left(x.old,120); end if;
     d := replace(d,x.old,x.new);
   end loop;
   execute d;
 end loop;
end $m$;

-- Historical daily-goal reward observed on 2026-12-30 at 17:36 NZDT. Logging only; no balance change.
insert into private.town_coin_ledger(user_id,amount,source,balance_after,created_at)
select 'ca2b6308-0ac8-452f-956f-04ec12b2801e'::uuid,10,'daily_goal_20',8360,'2026-12-30 04:36:01+00'::timestamptz
where exists (
 select 1 from public.profiles where id='ca2b6308-0ac8-452f-956f-04ec12b2801e' and username='reviewtest_yard123' and daily_bonus_awarded_date='2026-12-30'
)
and not exists (
 select 1 from private.town_coin_ledger where user_id='ca2b6308-0ac8-452f-956f-04ec12b2801e' and source='daily_goal_20'
 and (created_at at time zone 'Pacific/Auckland')::date='2026-12-30'
);

create or replace function public.ci_use_feed()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
 u uuid := (select auth.uid());
 n integer;
 rec public.pets;
 v_full integer;
begin
 if u is null then return jsonb_build_object('ok',false,'reason','not_authenticated'); end if;
 select qty into n from public.town_inventory where user_id=u and item_key='checkin_feed' for update;
 if coalesce(n,0)<1 then return jsonb_build_object('ok',false,'reason','no_feed'); end if;
 rec := private.persist_pet_decay(u);
 if rec.user_id is null then return jsonb_build_object('ok',false,'reason','no_pet'); end if;
 v_full := private.pet_fullness_now(rec.fullness, rec.fullness_as_of);
 if v_full >= 100 then return jsonb_build_object('ok',false,'reason','pet_full'); end if;
 update public.town_inventory set qty=qty-1 where user_id=u and item_key='checkin_feed';
 update public.pets set fullness=least(100,v_full+15), fullness_as_of=now(),
   mood=least(100,greatest(0,coalesce(rec.mood,80))+5), mood_as_of=now(), updated_at=now()
 where id=rec.id;
 return jsonb_build_object('ok',true,'feed',n-1,'pet_name',rec.name,'fullness',least(100,v_full+15));
end $$;
revoke all on function public.ci_use_feed() from public, anon;
grant execute on function public.ci_use_feed() to authenticated;

do $limit$
declare d text;
begin
 d := pg_get_functiondef('public.ci_submit_checkin(uuid,text,integer,boolean)'::regprocedure);
 if position($a$'seeds_awarded', v_seeds,
    'feed_awarded', v_feed,$a$ in d)=0 then raise exception 'seed response missing'; end if;
 execute replace(d,$a$'seeds_awarded', v_seeds,
    'feed_awarded', v_feed,$a$,$a$'seeds_awarded', v_seeds,
    'seed_limit_reached', (v_room.goal_type IN ('vocab','practice','reading','exercise') AND NOT COALESCE(p_is_makeup,false) AND v_seeds = 0),
    'feed_awarded', v_feed,$a$);
end $limit$;
