-- t252: daily neighbor orders + monthly member decoration
-- crop sell price exposed through the catalog price function (yard/furniture unchanged)
CREATE OR REPLACE FUNCTION private.town_yard_catalog_price(p_item_type text, p_kind text)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
BEGIN
  IF p_item_type = 'yard' THEN
    RETURN CASE p_kind
      WHEN 'bench' THEN 75 WHEN 'swing' THEN 220 WHEN 'picnic' THEN 60 WHEN 'hammock' THEN 160
      WHEN 'bbq' THEN 140 WHEN 'gazebo' THEN 480 WHEN 'fountain' THEN 380 WHEN 'pool' THEN 720
      WHEN 'flowerbed' THEN 90 WHEN 'wishtree' THEN 320 WHEN 'arch' THEN 190 WHEN 'tree-round' THEN 100
      WHEN 'tree-cherry' THEN 170 WHEN 'tree-palm' THEN 140 WHEN 'yardlamp' THEN 50 WHEN 'lights' THEN 120
      WHEN 'pethouse' THEN 180 WHEN 'snowman' THEN 80 WHEN 'pumpkin' THEN 65 WHEN 'teaset' THEN 150
      WHEN 'eggchair' THEN 210 WHEN 'tent' THEN 230 WHEN 'firepit' THEN 170 WHEN 'flowercart' THEN 160
      WHEN 'birdbath' THEN 110 WHEN 'windmill' THEN 260 WHEN 'stonelantern' THEN 95 WHEN 'greenhouse' THEN 680
      WHEN 'hottub' THEN 620 WHEN 'marblefountain' THEN 580 WHEN 'gardenbar' THEN 520 WHEN 'cabana' THEN 480
      WHEN 'goldlamp' THEN 360
      ELSE NULL
    END;
  ELSIF p_item_type = 'furniture' THEN
    RETURN CASE p_kind
      WHEN 'sofa' THEN 300 WHEN 'tv' THEN 340 WHEN 'table' THEN 80 WHEN 'rug' THEN 120
      WHEN 'dining' THEN 180 WHEN 'kitchen' THEN 400 WHEN 'bed' THEN 380 WHEN 'wardrobe' THEN 260
      WHEN 'mirror' THEN 90 WHEN 'bookshelf' THEN 200 WHEN 'desk' THEN 160 WHEN 'chair' THEN 60
      WHEN 'piano' THEN 620 WHEN 'plant' THEN 45 WHEN 'lamp' THEN 70 WHEN 'cattree' THEN 110
      WHEN 'toybox' THEN 55
      ELSE NULL
    END;
  ELSIF p_item_type = 'crop' THEN
    -- normal sell price per harvested crop
    RETURN CASE p_kind
      WHEN 'strawberry' THEN 6 WHEN 'tomato' THEN 8 WHEN 'carrot' THEN 5
      WHEN 'blueberry' THEN 11 WHEN 'sunflower' THEN 12 WHEN 'pumpkin' THEN 16
      ELSE NULL
    END;
  END IF;
  RETURN NULL;
END;
$function$;

CREATE TABLE IF NOT EXISTS private.town_neighbor_orders (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  slot smallint NOT NULL CHECK (slot BETWEEN 1 AND 3),
  neighbor text NOT NULL,
  seed_key text NOT NULL,
  qty integer NOT NULL CHECK (qty BETWEEN 1 AND 3),
  wrong_word text,
  fulfilled_at timestamptz,
  base_coins integer,
  bonus_coins numeric(8,2),
  paid_coins integer,
  PRIMARY KEY (user_id, day, slot)
);
ALTER TABLE private.town_neighbor_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_neighbor_orders FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS private.town_member_decor_claims (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month text NOT NULL CHECK (month ~ '^[0-9]{4}-[0-9]{2}$'),
  kind text NOT NULL,
  item_id uuid,
  claimed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, month)
);
ALTER TABLE private.town_member_decor_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.town_member_decor_claims FROM anon, authenticated;

CREATE OR REPLACE FUNCTION private.town_neighbor_orders_ensure(p_uid uuid, p_day date)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_slot int;
  v_h bigint;
  v_seeds text[] := ARRAY['strawberry','tomato','carrot','blueberry','sunflower','pumpkin'];
  v_neighbors text[] := ARRAY['邻居小鹿','邻居阿茶','邻居米米','邻居豆豆','邻居安安','邻居可可'];
  v_word text;
  v_word_slot int;
BEGIN
  IF EXISTS (SELECT 1 FROM private.town_neighbor_orders WHERE user_id = p_uid AND day = p_day) THEN
    RETURN;
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_uid::text || p_day::text, 252));
  IF EXISTS (SELECT 1 FROM private.town_neighbor_orders WHERE user_id = p_uid AND day = p_day) THEN
    RETURN;
  END IF;

  SELECT w.word INTO v_word
    FROM public.wb_wrong w
   WHERE w.user_id = p_uid
   ORDER BY w.last_at DESC NULLS LAST, w.item_key
   LIMIT 1;
  v_h := ('x' || substr(md5(p_uid::text || p_day::text || 'word'), 1, 7))::bit(28)::bigint;
  v_word_slot := CASE WHEN v_word IS NULL THEN 0 ELSE 1 + (v_h % 3)::int END;

  FOR v_slot IN 1..3 LOOP
    v_h := ('x' || substr(md5(p_uid::text || p_day::text || v_slot::text), 1, 7))::bit(28)::bigint;
    INSERT INTO private.town_neighbor_orders (user_id, day, slot, neighbor, seed_key, qty, wrong_word)
    VALUES (
      p_uid, p_day, v_slot,
      v_neighbors[1 + ((v_h / 7) % 6)::int],
      v_seeds[1 + (v_h % 6)::int],
      1 + ((v_h / 97) % 3)::int,
      CASE WHEN v_slot = v_word_slot THEN v_word ELSE NULL END
    )
    ON CONFLICT DO NOTHING;
  END LOOP;
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_neighbor_orders()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_day date := private.auckland_today();
  v_used numeric := 0;
  v_orders jsonb;
  v_points integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  PERFORM private.town_neighbor_orders_ensure(v_uid, v_day);
  SELECT COALESCE(sum(bonus_coins), 0) INTO v_used
    FROM private.town_neighbor_orders
   WHERE user_id = v_uid AND day = v_day AND fulfilled_at IS NOT NULL;
  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'slot', o.slot,
      'neighbor', o.neighbor,
      'seedKey', o.seed_key,
      'qty', o.qty,
      'sellPrice', private.town_yard_catalog_price('crop', o.seed_key),
      'base', o.qty * private.town_yard_catalog_price('crop', o.seed_key),
      'wrongWord', o.wrong_word,
      'fulfilled', o.fulfilled_at IS NOT NULL,
      'paid', o.paid_coins,
      'have', COALESCE((SELECT b.qty FROM public.town_yard_basket b WHERE b.user_id = v_uid AND b.seed_key = o.seed_key), 0)
    ) ORDER BY o.slot), '[]'::jsonb)
    INTO v_orders
    FROM private.town_neighbor_orders o
   WHERE o.user_id = v_uid AND o.day = v_day;

  RETURN jsonb_build_object(
    'ok', true, 'day', v_day, 'orders', v_orders,
    'bonus_used', v_used, 'bonus_cap', 30,
    'bonus_left', GREATEST(0, 30 - v_used),
    'points', v_points,
    'points_blocked', private.is_points_blocked(v_uid)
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
  -- serialize this user's fulfilments so the daily cap is exact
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

  UPDATE public.profiles
     SET points = COALESCE(points, 0) + v_pay
   WHERE id = v_uid
   RETURNING points INTO v_points;

  UPDATE private.town_neighbor_orders
     SET fulfilled_at = now(), base_coins = v_base, bonus_coins = v_bonus, paid_coins = v_pay
   WHERE user_id = v_uid AND day = v_day AND slot = p_slot;

  SELECT COALESCE(jsonb_agg(jsonb_build_object('seedKey', seed_key, 'count', qty)), '[]'::jsonb)
    INTO v_basket FROM public.town_yard_basket WHERE user_id = v_uid AND qty > 0;

  RETURN jsonb_build_object(
    'ok', true, 'slot', p_slot, 'paid', v_pay, 'base', v_base, 'bonus', v_bonus,
    'bonus_used', v_used + v_bonus, 'bonus_cap', 30,
    'points', v_points, 'basket', v_basket
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_member_decor_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_month text := to_char(private.auckland_today(), 'YYYY-MM');
  v_claim text;
  v_owned jsonb;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  SELECT kind INTO v_claim FROM private.town_member_decor_claims WHERE user_id = v_uid AND month = v_month;
  SELECT COALESCE(jsonb_agg(DISTINCT kind), '[]'::jsonb) INTO v_owned
    FROM private.town_member_decor_claims WHERE user_id = v_uid;
  RETURN jsonb_build_object(
    'ok', true,
    'is_member', private.farm_is_member(v_uid),
    'month', v_month,
    'claimed_this_month', v_claim IS NOT NULL,
    'claimed_kind', v_claim,
    'owned', v_owned,
    'choices', jsonb_build_array('membermailbox', 'memberwreath')
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.town_member_decor_claim(p_kind text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_uid uuid := (SELECT auth.uid());
  v_month text := to_char(private.auckland_today(), 'YYYY-MM');
  v_item uuid;
  v_points integer;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF NOT private.farm_is_member(v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'members_only');
  END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('membermailbox', 'memberwreath') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unknown_item');
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF EXISTS (SELECT 1 FROM private.town_member_decor_claims WHERE user_id = v_uid AND month = v_month) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_claimed', 'month', v_month);
  END IF;
  INSERT INTO public.town_yard_items (user_id, item_type, kind, paid_price)
  VALUES (v_uid, 'yard', p_kind, 0)
  RETURNING id INTO v_item;
  INSERT INTO private.town_member_decor_claims (user_id, month, kind, item_id)
  VALUES (v_uid, v_month, p_kind, v_item);
  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid;
  RETURN jsonb_build_object('ok', true, 'kind', p_kind, 'month', v_month, 'points', v_points, 'item_id', v_item);
EXCEPTION WHEN unique_violation THEN
  RETURN jsonb_build_object('ok', false, 'error', 'already_claimed', 'month', v_month);
END;
$function$;

REVOKE ALL ON FUNCTION public.town_neighbor_orders() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_neighbor_order_fulfil(integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_member_decor_status() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.town_member_decor_claim(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.town_neighbor_orders() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_neighbor_order_fulfil(integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_member_decor_status() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.town_member_decor_claim(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION private.town_neighbor_orders_ensure(uuid, date) FROM PUBLIC, anon, authenticated;
