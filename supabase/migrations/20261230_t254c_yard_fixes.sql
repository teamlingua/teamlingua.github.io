-- t254c: record balances for decorations, awards and shop spending.
CREATE TABLE private.town_coin_recorded_balances (
 kind text NOT NULL,
 record_id text NOT NULL,
 user_id uuid NOT NULL,
 balance_after integer NOT NULL,
 estimated boolean NOT NULL DEFAULT false,
 PRIMARY KEY(kind,record_id)
);
ALTER TABLE private.town_coin_recorded_balances ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_coin_recorded_balances FROM PUBLIC,anon,authenticated;

CREATE FUNCTION private.t254c_record_balance() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE v_user uuid; v_kind text; v_bal integer;
BEGIN
 IF TG_TABLE_NAME='points_award_log' THEN
   IF COALESCE(NEW.awarded,0)=0 THEN RETURN NEW; END IF;
   v_user:=NEW.target_id; v_kind:='award';
 ELSIF TG_TABLE_NAME='tl86_spend_log' THEN
   IF COALESCE(NEW.amount,0)=0 THEN RETURN NEW; END IF;
   v_user:=NEW.user_id; v_kind:='spend';
 ELSE
   IF COALESCE(NEW.paid_price,0)<=0 THEN RETURN NEW; END IF;
   v_user:=NEW.user_id; v_kind:='item';
 END IF;
 SELECT COALESCE(points,0) INTO v_bal FROM public.profiles WHERE id=v_user;
 IF v_bal IS NOT NULL THEN
   INSERT INTO private.town_coin_recorded_balances(kind,record_id,user_id,balance_after)
   VALUES(v_kind,NEW.id::text,v_user,v_bal)
   ON CONFLICT(kind,record_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.t254c_record_balance() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER t254c_award_balance AFTER INSERT ON private.points_award_log FOR EACH ROW EXECUTE FUNCTION private.t254c_record_balance();
CREATE TRIGGER t254c_spend_balance AFTER INSERT ON public.tl86_spend_log FOR EACH ROW EXECUTE FUNCTION private.t254c_record_balance();
CREATE TRIGGER t254c_item_balance AFTER INSERT ON public.town_yard_items FOR EACH ROW EXECUTE FUNCTION private.t254c_record_balance();

-- Save a fixed historical value once. Later coin changes do not rewrite it.
DO $$
DECLARE u record; e record; v_run integer; v_value integer;
BEGIN
 FOR u IN
   SELECT p.id,COALESCE(p.points,0) AS points FROM public.profiles p
   WHERE EXISTS(SELECT 1 FROM private.points_award_log l WHERE l.target_id=p.id AND COALESCE(l.awarded,0)<>0)
      OR EXISTS(SELECT 1 FROM public.town_yard_items i WHERE i.user_id=p.id AND COALESCE(i.paid_price,0)>0)
      OR EXISTS(SELECT 1 FROM public.tl86_spend_log s WHERE s.user_id=p.id)
 LOOP
   v_run:=u.points;
   FOR e IN
    SELECT * FROM (
      SELECT g.created_at AS at,g.amount,g.balance_after AS bal,NULL::text AS kind,NULL::text AS rid
        FROM private.town_coin_ledger g WHERE g.user_id=u.id AND COALESCE(g.amount,0)<>0
      UNION ALL
      SELECT l.created_at,l.awarded,NULL::integer,'award',l.id::text
        FROM private.points_award_log l WHERE l.target_id=u.id AND COALESCE(l.awarded,0)<>0
      UNION ALL
      SELECT s.created_at,-ABS(COALESCE(s.amount,0)),NULL::integer,'spend',s.id::text
        FROM public.tl86_spend_log s WHERE s.user_id=u.id AND COALESCE(s.amount,0)<>0
      UNION ALL
      SELECT o.fulfilled_at,COALESCE(o.paid_coins,0),NULL::integer,NULL::text,NULL::text
        FROM private.town_neighbor_orders o
       WHERE o.user_id=u.id AND o.fulfilled_at IS NOT NULL AND COALESCE(o.paid_coins,0)<>0
         AND NOT EXISTS(SELECT 1 FROM private.town_coin_ledger g WHERE g.user_id=u.id AND g.source='neighbor_order'
           AND g.created_at BETWEEN o.fulfilled_at-interval '2 seconds' AND o.fulfilled_at+interval '2 seconds')
      UNION ALL
      SELECT i.created_at,-ABS(i.paid_price),NULL::integer,'item',i.id::text
        FROM public.town_yard_items i WHERE i.user_id=u.id AND COALESCE(i.paid_price,0)>0
      UNION ALL
      -- Remaining plots planted before the ledger began.
      SELECT pl.planted_at,-COALESCE((SELECT sp.price FROM private.town_yard_seed_spec(pl.seed_key) sp),0),NULL::integer,NULL::text,NULL::text
        FROM public.town_yard_plots pl
       WHERE pl.user_id=u.id AND pl.planted_at < '2026-12-30 03:16:00+00'
    ) x ORDER BY at DESC NULLS LAST
   LOOP
     v_value:=COALESCE(e.bal,v_run);
     IF e.kind IS NOT NULL THEN
       INSERT INTO private.town_coin_recorded_balances(kind,record_id,user_id,balance_after,estimated)
       VALUES(e.kind,e.rid,u.id,v_value,true) ON CONFLICT DO NOTHING;
     END IF;
     v_run:=v_value-COALESCE(e.amount,0);
   END LOOP;
 END LOOP;
 END $$;

-- The earlier test trace established the actual watering reward of +2 at 03:07:39 UTC;
-- that watering row was later cleared for retesting.
UPDATE private.town_coin_recorded_balances b
   SET balance_after=b.balance_after-2
 WHERE b.user_id='ca2b6308-0ac8-452f-956f-04ec12b2801e'
   AND b.estimated
   AND (
     (b.kind='award' AND EXISTS(SELECT 1 FROM private.points_award_log l WHERE l.id::text=b.record_id AND l.created_at<'2026-12-30 03:07:39+00'))
     OR (b.kind='spend' AND EXISTS(SELECT 1 FROM public.tl86_spend_log s WHERE s.id::text=b.record_id AND s.created_at<'2026-12-30 03:07:39+00'))
     OR (b.kind='item' AND EXISTS(SELECT 1 FROM public.town_yard_items i WHERE i.id::text=b.record_id AND i.created_at<'2026-12-30 03:07:39+00'))
   );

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
    SELECT g.created_at AS at, g.source, g.amount, g.balance_after AS balance
      FROM private.town_coin_ledger g
     WHERE g.user_id = v_uid AND COALESCE(g.amount, 0) <> 0
    UNION ALL
    SELECT l.created_at, COALESCE(l.source, 'award'), l.awarded, (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='award' AND b.record_id=l.id::text)
      FROM private.points_award_log l
     WHERE l.target_id = v_uid AND COALESCE(l.awarded, 0) <> 0
    UNION ALL
    SELECT s.created_at, 'spend_' || COALESCE(s.kind, 'shop'), -ABS(COALESCE(s.amount, 0)), (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='spend' AND b.record_id=s.id::text)
      FROM public.tl86_spend_log s
     WHERE s.user_id = v_uid AND COALESCE(s.amount, 0) <> 0
    UNION ALL
    SELECT o.fulfilled_at, 'neighbor_order', COALESCE(o.paid_coins, 0), NULL::integer
      FROM private.town_neighbor_orders o
     WHERE o.user_id = v_uid AND o.fulfilled_at IS NOT NULL AND COALESCE(o.paid_coins, 0) <> 0
       AND NOT EXISTS (
         SELECT 1 FROM private.town_coin_ledger g
          WHERE g.user_id = v_uid AND g.source = 'neighbor_order'
            AND g.created_at BETWEEN o.fulfilled_at - interval '2 seconds' AND o.fulfilled_at + interval '2 seconds'
       )
    UNION ALL
    SELECT i.created_at, 'yard_buy', -ABS(i.paid_price), (SELECT b.balance_after FROM private.town_coin_recorded_balances b WHERE b.kind='item' AND b.record_id=i.id::text)
      FROM public.town_yard_items i
     WHERE i.user_id = v_uid AND COALESCE(i.paid_price, 0) > 0
  )
  SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'at', at, 'source', source, 'amount', amount, 'balance', balance
    ) ORDER BY at DESC), '[]'::jsonb)
    INTO v_rows
    FROM (SELECT * FROM ev ORDER BY at DESC LIMIT 40) x;

  RETURN jsonb_build_object('ok', true, 'points', v_points, 'rows', v_rows);
END;
$function$
;
CREATE OR REPLACE FUNCTION public.town_yard_contest_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_week date := private.town_yard_week_start(private.auckland_today());
  v_prev date := private.town_yard_week_start(private.auckland_today()) - 7;
  v_board jsonb;
  v_voted uuid;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT owner INTO v_voted FROM private.town_yard_votes WHERE voter = v_uid AND week_start = v_week;
  SELECT COALESCE(jsonb_agg(jsonb_build_object('owner', s.owner, 'votes', s.votes,
      'name', COALESCE(NULLIF(pg_catalog.btrim(p.display_name), ''), NULLIF(pg_catalog.btrim(p.username), ''), '邻居'),
      'is_me', s.owner = v_uid) ORDER BY s.votes DESC, s.owner), '[]'::jsonb)
    INTO v_board
    FROM (
      SELECT owner, count(*)::int AS votes
        FROM private.town_yard_votes
       WHERE week_start = v_week
       GROUP BY owner
       ORDER BY votes DESC, owner
       LIMIT 10
    ) s LEFT JOIN public.profiles p ON p.id = s.owner;
  RETURN jsonb_build_object(
    'ok', true, 'week_start', v_week, 'prev_week', v_prev,
    'voted_owner', v_voted, 'board', v_board,
    'next_week', v_week + 7,
    'prev_rank', (SELECT z.rank FROM (SELECT owner, rank() OVER (ORDER BY count(*) DESC, owner) AS rank FROM private.town_yard_votes WHERE week_start=v_prev GROUP BY owner) z WHERE z.owner=v_uid),
    'awards', COALESCE((SELECT jsonb_agg(jsonb_build_object('week_start',a.week_start,'rank',a.rank,'kind',a.kind) ORDER BY a.week_start) FROM private.town_yard_contest_awards a WHERE a.user_id=v_uid),'[]'::jsonb),
    'claimed_prev', EXISTS (SELECT 1 FROM private.town_yard_contest_awards WHERE user_id = v_uid AND week_start = v_prev)
  );
END;
$function$
;
CREATE OR REPLACE FUNCTION public.town_yard_signin_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_month text := to_char(private.auckland_today(), 'YYYY-MM');
  v_streak integer;
  v_start date;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT s.streak, s.streak_start INTO v_streak, v_start FROM private.town_yard_streak(v_uid, v_day) s;
  RETURN jsonb_build_object(
    'ok', true,
    'calendar', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('day', s.day, 'makeup', s.makeup) ORDER BY s.day)
        FROM private.town_yard_signins s
       WHERE s.user_id=v_uid AND s.day >= date_trunc('month',v_day)::date AND s.day < (date_trunc('month',v_day)+interval '1 month')::date
    ), '[]'::jsonb),
    'seed_rewards', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('day',(r.created_at AT TIME ZONE 'Pacific/Auckland')::date,'milestone',r.milestone) ORDER BY r.created_at)
        FROM private.town_yard_streak_rewards r WHERE r.user_id=v_uid AND r.kind='seedpack'
    ), '[]'::jsonb),
    'free_seeds', COALESCE((SELECT qty FROM private.town_yard_free_seeds WHERE user_id = v_uid), 0),
    'day', v_day,
    'signed_today', EXISTS (SELECT 1 FROM private.town_yard_signins WHERE user_id = v_uid AND day = v_day),
    'streak', COALESCE(v_streak, 0),
    'makeup_used', EXISTS (SELECT 1 FROM private.town_yard_makeup WHERE user_id = v_uid AND month = v_month),
    'rewards', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('milestone', milestone, 'kind', kind, 'streak_start', streak_start) ORDER BY created_at)
      FROM private.town_yard_streak_rewards WHERE user_id = v_uid
    ), '[]'::jsonb)
  );
END;
$function$
;

CREATE OR REPLACE FUNCTION public.town_yard_water_status(p_owner uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE
 v_uid uuid := (SELECT auth.uid());
 v_day date := private.auckland_today();
 v_count integer;
 v_we integer;
 v_oe integer;
 v_w integer:=0;
 v_o integer:=0;
BEGIN
 IF v_uid IS NULL THEN RETURN jsonb_build_object('ok',false,'error','login_required'); END IF;
 SELECT count(*) INTO v_count FROM private.town_yard_waters WHERE waterer=v_uid AND day=v_day;
 SELECT COALESCE(sum(CASE WHEN waterer=v_uid THEN waterer_coins ELSE 0 END + CASE WHEN owner=v_uid THEN owner_coins ELSE 0 END),0)
   INTO v_we FROM private.town_yard_waters WHERE day=v_day AND (waterer=v_uid OR owner=v_uid);
 SELECT COALESCE(sum(CASE WHEN waterer=p_owner THEN waterer_coins ELSE 0 END + CASE WHEN owner=p_owner THEN owner_coins ELSE 0 END),0)
   INTO v_oe FROM private.town_yard_waters WHERE day=v_day AND (waterer=p_owner OR owner=p_owner);
 IF NOT private.is_points_blocked(v_uid) THEN v_w:=GREATEST(0,LEAST(2,10-v_we)); END IF;
 IF p_owner IS NOT NULL AND NOT private.is_points_blocked(p_owner) THEN v_o:=GREATEST(0,LEAST(2,10-v_oe)); END IF;
 RETURN jsonb_build_object('ok',true,'watered_today',v_count,'daily_limit',5,'remaining',GREATEST(0,5-v_count),
   'already_watered',EXISTS(SELECT 1 FROM private.town_yard_waters WHERE waterer=v_uid AND owner=p_owner AND day=v_day),
   'is_friend',CASE WHEN p_owner IS NULL OR p_owner=v_uid THEN false ELSE private.farm_are_friends(v_uid,p_owner) END,
   'reward',2,'waterer_coins',v_w,'owner_coins',v_o,'blocked',private.is_points_blocked(v_uid),
   'earned_today',v_we,'coin_cap',10);
END $$;
REVOKE ALL ON FUNCTION public.town_yard_water_status(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.town_yard_water_status(uuid) TO authenticated,service_role;
