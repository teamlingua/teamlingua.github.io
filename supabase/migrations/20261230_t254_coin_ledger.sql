-- t254 retest: record yard coin changes with the balance after the change.
CREATE TABLE IF NOT EXISTS private.town_coin_ledger (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL,
  amount integer NOT NULL,
  source text NOT NULL,
  balance_after integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS town_coin_ledger_user_at ON private.town_coin_ledger (user_id, created_at DESC);
ALTER TABLE private.town_coin_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_coin_ledger FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.town_coin_ledger_add(p_user uuid, p_amount integer, p_source text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE v_bal integer;
BEGIN
  IF p_user IS NULL OR COALESCE(p_amount, 0) = 0 THEN RETURN; END IF;
  SELECT COALESCE(points, 0) INTO v_bal FROM public.profiles WHERE id = p_user;
  INSERT INTO private.town_coin_ledger (user_id, amount, source, balance_after)
  VALUES (p_user, p_amount, p_source, v_bal);
END;
$$;
REVOKE ALL ON FUNCTION private.town_coin_ledger_add(uuid, integer, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.town_yard_plant(p_plot_idx integer, p_seed_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_price integer;
  v_sell integer;
  v_yield integer;
  v_grow integer;
  v_points integer;
  v_ready timestamptz;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN RETURN jsonb_build_object('ok', false, 'error', 'points_blocked'); END IF;
  IF p_plot_idx IS NULL OR p_plot_idx < 0 OR p_plot_idx > 11 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_plot');
  END IF;
  SELECT price, sell, yield_qty, grow_sec INTO v_price, v_sell, v_yield, v_grow
  FROM private.town_yard_seed_spec(p_seed_key);
  IF v_price IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unknown_seed'); END IF;

  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF v_points < v_price THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_points', 'points', v_points);
  END IF;

  v_ready := now() + make_interval(secs => v_grow);
  UPDATE public.profiles SET points = v_points - v_price, updated_at = now() WHERE id = v_uid;
  INSERT INTO public.town_yard_plots (user_id, plot_idx, seed_key, ready_at, planted_at)
  VALUES (v_uid, p_plot_idx, p_seed_key, v_ready, now())
  ON CONFLICT (user_id, plot_idx) DO UPDATE
    SET seed_key = EXCLUDED.seed_key, ready_at = EXCLUDED.ready_at, planted_at = now();
  PERFORM private.town_coin_ledger_add(v_uid, -v_price, 'seed_buy');

  RETURN jsonb_build_object('ok', true, 'points', v_points - v_price, 'price', v_price, 'ready_at', v_ready);
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_sell_basket()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_base integer := 0;
  v_total integer := 0;
  v_count integer := 0;
  v_before integer;
  v_new_points integer;
  v_row record;
  v_spec record;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;
  IF private.is_points_blocked(v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'points_blocked');
  END IF;

  FOR v_row IN
    SELECT seed_key, qty FROM public.town_yard_basket
     WHERE user_id = v_uid AND qty > 0
     FOR UPDATE
  LOOP
    SELECT * INTO v_spec FROM private.town_yard_seed_spec(v_row.seed_key);
    IF v_spec.sell IS NOT NULL THEN
      v_base := v_base + (v_row.qty * v_spec.sell);
      v_count := v_count + v_row.qty;
    END IF;
  END LOOP;

  IF v_count <= 0 OR v_base <= 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'empty_basket');
  END IF;

  IF v_count >= 3 THEN
    v_total := pg_catalog.round((v_base * 1.1)::numeric)::integer;
  ELSE
    v_total := v_base;
  END IF;

  DELETE FROM public.town_yard_basket WHERE user_id = v_uid;

  SELECT COALESCE(points, 0) INTO v_before FROM public.profiles WHERE id = v_uid FOR UPDATE;
  UPDATE public.profiles
     SET points = COALESCE(points, 0) + v_total
   WHERE id = v_uid
   RETURNING points INTO v_new_points;
  PERFORM private.town_coin_ledger_add(v_uid, COALESCE(v_new_points, v_before) - v_before, 'basket_sale');

  RETURN jsonb_build_object(
    'ok', true,
    'earned', v_total,
    'base_earned', v_base,
    'bonus_applied', (v_count >= 3),
    'sold_count', v_count,
    'points', v_new_points
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_neighbor_order_fulfil(p_slot integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_order private.town_neighbor_orders%ROWTYPE;
  v_sell integer;
  v_base integer;
  v_extra numeric;
  v_used numeric;
  v_bonus numeric;
  v_pay integer;
  v_have integer;
  v_before integer;
  v_points integer;
  v_basket jsonb;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'points_blocked');
  END IF;
  IF p_slot IS NULL OR p_slot < 1 OR p_slot > 3 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'bad_slot');
  END IF;

  PERFORM private.town_neighbor_orders_ensure(v_uid, v_day);
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;

  SELECT * INTO v_order FROM private.town_neighbor_orders
   WHERE user_id = v_uid AND day = v_day AND slot = p_slot
   FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'no_order'); END IF;
  IF v_order.fulfilled_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_fulfilled');
  END IF;

  v_sell := private.town_yard_catalog_price('crop', v_order.seed_key);
  IF v_sell IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unknown_crop'); END IF;

  SELECT qty INTO v_have FROM public.town_yard_basket
   WHERE user_id = v_uid AND seed_key = v_order.seed_key
   FOR UPDATE;
  IF COALESCE(v_have, 0) < v_order.qty THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_enough_crops', 'have', COALESCE(v_have, 0), 'need', v_order.qty);
  END IF;

  v_base := v_order.qty * v_sell;
  v_extra := v_base * 0.5;
  SELECT COALESCE(sum(bonus_coins), 0) INTO v_used
    FROM private.town_neighbor_orders
   WHERE user_id = v_uid AND day = v_day AND fulfilled_at IS NOT NULL;
  v_bonus := GREATEST(0, LEAST(v_extra, 30 - v_used));
  v_pay := pg_catalog.round(v_base + v_bonus)::integer;

  UPDATE public.town_yard_basket
     SET qty = qty - v_order.qty, updated_at = now()
   WHERE user_id = v_uid AND seed_key = v_order.seed_key;
  DELETE FROM public.town_yard_basket WHERE user_id = v_uid AND qty <= 0;

  SELECT COALESCE(points, 0) INTO v_before FROM public.profiles WHERE id = v_uid;
  UPDATE public.profiles
     SET points = COALESCE(points, 0) + v_pay
   WHERE id = v_uid
   RETURNING points INTO v_points;

  UPDATE private.town_neighbor_orders
     SET fulfilled_at = now(), base_coins = v_base, bonus_coins = v_bonus, paid_coins = v_pay
   WHERE user_id = v_uid AND day = v_day AND slot = p_slot;
  PERFORM private.town_coin_ledger_add(v_uid, COALESCE(v_points, v_before) - v_before, 'neighbor_order');

  SELECT COALESCE(jsonb_agg(jsonb_build_object('seedKey', seed_key, 'count', qty)), '[]'::jsonb)
    INTO v_basket FROM public.town_yard_basket WHERE user_id = v_uid AND qty > 0;

  RETURN jsonb_build_object(
    'ok', true, 'slot', p_slot, 'paid', v_pay, 'base', v_base, 'bonus', v_bonus,
    'bonus_used', v_used + v_bonus, 'bonus_cap', 30,
    'points', v_points, 'basket', v_basket
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_yard_water_friend(p_owner uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_count integer;
  v_earned integer;
  v_w integer := 0;
  v_o integer := 0;
  v_before integer;
  v_wp integer;
  v_op integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF p_owner IS NULL OR p_owner = v_uid THEN RETURN jsonb_build_object('ok', false, 'error', 'bad_friend'); END IF;
  IF NOT private.farm_are_friends(v_uid, p_owner) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_friends');
  END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (v_uid, p_owner) ORDER BY id FOR UPDATE;
  IF EXISTS (SELECT 1 FROM private.town_yard_waters WHERE waterer = v_uid AND owner = p_owner AND day = v_day) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_watered');
  END IF;
  SELECT count(*) INTO v_count FROM private.town_yard_waters WHERE waterer = v_uid AND day = v_day;
  IF v_count >= 5 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit');
  END IF;

  SELECT COALESCE(sum(c), 0) INTO v_earned FROM (
    SELECT waterer_coins AS c FROM private.town_yard_waters WHERE waterer = v_uid AND day = v_day
    UNION ALL
    SELECT owner_coins FROM private.town_yard_waters WHERE owner = v_uid AND day = v_day
  ) x;
  IF v_earned < 10 AND NOT private.is_points_blocked(v_uid) THEN v_w := LEAST(2, 10 - v_earned); END IF;

  SELECT COALESCE(sum(c), 0) INTO v_earned FROM (
    SELECT waterer_coins AS c FROM private.town_yard_waters WHERE waterer = p_owner AND day = v_day
    UNION ALL
    SELECT owner_coins FROM private.town_yard_waters WHERE owner = p_owner AND day = v_day
  ) x;
  IF v_earned < 10 AND NOT private.is_points_blocked(p_owner) THEN v_o := LEAST(2, 10 - v_earned); END IF;

  INSERT INTO private.town_yard_waters (waterer, owner, day, waterer_coins, owner_coins)
  VALUES (v_uid, p_owner, v_day, v_w, v_o);

  IF v_w > 0 THEN
    SELECT COALESCE(points, 0) INTO v_before FROM public.profiles WHERE id = v_uid;
    UPDATE public.profiles SET points = COALESCE(points, 0) + v_w WHERE id = v_uid RETURNING points INTO v_wp;
    v_w := GREATEST(0, COALESCE(v_wp, v_before) - v_before);
    PERFORM private.town_coin_ledger_add(v_uid, v_w, 'yard_water');
  ELSE
    SELECT COALESCE(points, 0) INTO v_wp FROM public.profiles WHERE id = v_uid;
  END IF;
  IF v_o > 0 THEN
    SELECT COALESCE(points, 0) INTO v_before FROM public.profiles WHERE id = p_owner;
    -- A blocked waterer must not cancel the owner's own watering coins.
    PERFORM set_config('tl.points_actor_exempt', 'on', true);
    UPDATE public.profiles SET points = COALESCE(points, 0) + v_o WHERE id = p_owner RETURNING points INTO v_op;
    PERFORM set_config('tl.points_actor_exempt', 'off', true);
    v_o := GREATEST(0, COALESCE(v_op, v_before) - v_before);
    PERFORM private.town_coin_ledger_add(p_owner, v_o, 'yard_water');
  END IF;
  UPDATE private.town_yard_waters
     SET waterer_coins = v_w, owner_coins = v_o
   WHERE waterer = v_uid AND owner = p_owner AND day = v_day;

  RETURN jsonb_build_object(
    'ok', true, 'waterer_coins', v_w, 'owner_coins', v_o,
    'points', v_wp, 'watered_today', v_count + 1, 'daily_limit', 5
  );
END;
$function$;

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
    SELECT l.created_at, COALESCE(l.source, 'award'), l.awarded, NULL::integer
      FROM private.points_award_log l
     WHERE l.target_id = v_uid AND COALESCE(l.awarded, 0) <> 0
    UNION ALL
    SELECT s.created_at, 'spend_' || COALESCE(s.kind, 'shop'), -ABS(COALESCE(s.amount, 0)), NULL::integer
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
    SELECT i.created_at, 'yard_buy', -ABS(i.paid_price), NULL::integer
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
$function$;

REVOKE ALL ON FUNCTION public.town_coin_history() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.town_coin_history() TO authenticated, service_role;
