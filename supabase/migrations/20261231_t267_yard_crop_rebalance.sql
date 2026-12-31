-- Rebalance yard crops (20 min to 24 h), add 10 regular crops and 5 member crops.
-- Plots already planted keep their stored ready_at, so in-progress crops ripen on their original schedule.
CREATE OR REPLACE FUNCTION private.town_yard_seed_spec(p_seed_key text, OUT price integer, OUT sell integer, OUT yield_qty integer, OUT grow_sec integer)
 RETURNS record
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
BEGIN
  CASE p_seed_key
    WHEN 'strawberry' THEN price := 5; sell := 5; yield_qty := 3; grow_sec := 1200;
    WHEN 'lettuce' THEN price := 6; sell := 6; yield_qty := 3; grow_sec := 1500;
    WHEN 'carrot' THEN price := 6; sell := 5; yield_qty := 4; grow_sec := 1800;
    WHEN 'tomato' THEN price := 6; sell := 7; yield_qty := 3; grow_sec := 2400;
    WHEN 'corn' THEN price := 7; sell := 12; yield_qty := 2; grow_sec := 3000;
    WHEN 'sunflower' THEN price := 8; sell := 13; yield_qty := 2; grow_sec := 3600;
    WHEN 'pea' THEN price := 8; sell := 9; yield_qty := 3; grow_sec := 4500;
    WHEN 'onion' THEN price := 9; sell := 10; yield_qty := 3; grow_sec := 5400;
    WHEN 'blueberry' THEN price := 10; sell := 11; yield_qty := 3; grow_sec := 7200;
    WHEN 'potato' THEN price := 11; sell := 12; yield_qty := 3; grow_sec := 9000;
    WHEN 'cucumber' THEN price := 12; sell := 13; yield_qty := 3; grow_sec := 10800;
    WHEN 'grape' THEN price := 13; sell := 14; yield_qty := 3; grow_sec := 14400;
    WHEN 'eggplant' THEN price := 14; sell := 22; yield_qty := 2; grow_sec := 18000;
    WHEN 'pumpkin' THEN price := 15; sell := 24; yield_qty := 2; grow_sec := 21600;
    WHEN 'chili' THEN price := 16; sell := 17; yield_qty := 3; grow_sec := 25200;
    WHEN 'cabbage' THEN price := 17; sell := 28; yield_qty := 2; grow_sec := 28800;
    WHEN 'watermelon' THEN price := 19; sell := 31; yield_qty := 2; grow_sec := 36000;
    WHEN 'mushroom' THEN price := 21; sell := 33; yield_qty := 2; grow_sec := 43200;
    WHEN 'nightpea' THEN price := 22; sell := 71; yield_qty := 1; grow_sec := 50400;
    WHEN 'pineapple' THEN price := 23; sell := 75; yield_qty := 1; grow_sec := 57600;
    WHEN 'cherry' THEN price := 24; sell := 79; yield_qty := 1; grow_sec := 64800;
    WHEN 'peach' THEN price := 25; sell := 83; yield_qty := 1; grow_sec := 72000;
    WHEN 'moonmelon' THEN price := 26; sell := 86; yield_qty := 1; grow_sec := 79200;
    WHEN 'starberry' THEN price := 28; sell := 91; yield_qty := 1; grow_sec := 86400;
    WHEN 'kumquat' THEN price := 13; sell := 41; yield_qty := 1; grow_sec := 2700;
    WHEN 'dragonfruit' THEN price := 21; sell := 68; yield_qty := 1; grow_sec := 10800;
    WHEN 'crystalberry' THEN price := 31; sell := 99; yield_qty := 1; grow_sec := 28800;
    WHEN 'rainbowfruit' THEN price := 41; sell := 132; yield_qty := 1; grow_sec := 57600;
    WHEN 'auroralotus' THEN price := 50; sell := 160; yield_qty := 1; grow_sec := 86400;
    ELSE price := NULL; sell := NULL; yield_qty := NULL; grow_sec := NULL;
  END CASE;
END;
$function$;

DO $migration$
DECLARE
  v_def text;
  v_new text;
BEGIN
  -- Seed bundle: equal odds across the 24 regular seeds only.
  v_def := pg_get_functiondef('public.town_buy(text)'::regprocedure);
  v_new := regexp_replace(v_def,
    $re$\(array\['strawberry'[^]]*\]\)\[1 \+ floor\(random\(\) \* [0-9]+\)::integer\]$re$,
    $rp$(array['strawberry','lettuce','carrot','tomato','corn','sunflower','pea','onion','blueberry','potato','cucumber','grape','eggplant','pumpkin','chili','cabbage','watermelon','mushroom','nightpea','pineapple','cherry','peach','moonmelon','starberry'])[1 + floor(random() * 24)::integer]$rp$);
  IF v_new = v_def AND position('starberry' in v_def) = 0 THEN
    RAISE EXCEPTION 'town_buy seed pool not found';
  END IF;
  EXECUTE v_new;

  -- Seed price range.
  v_def := pg_get_functiondef('public.ci_get_town_details()'::regprocedure);
  v_new := regexp_replace(v_def,
    $re$unnest\(array\['strawberry'[^]]*\]\)$re$,
    $rp$unnest(array['strawberry','lettuce','carrot','tomato','corn','sunflower','pea','onion','blueberry','potato','cucumber','grape','eggplant','pumpkin','chili','cabbage','watermelon','mushroom','nightpea','pineapple','cherry','peach','moonmelon','starberry','kumquat','dragonfruit','crystalberry','rainbowfruit','auroralotus'])$rp$);
  IF v_new = v_def AND position('auroralotus' in v_def) = 0 THEN
    RAISE EXCEPTION 'ci_get_town_details seed list not found';
  END IF;
  EXECUTE v_new;

  -- Shop price catalog: replace the seed entries, keep everything else in place.
  v_def := pg_get_functiondef('public.town_shop_prices()'::regprocedure);
  IF position('auroralotus' in v_def) = 0 THEN
    v_new := regexp_replace(v_def,
    $re$\["seed","strawberry"[^\]]*\](,\["seed","[^"]*","[^"]*"\])*$re$,
    $rp$["seed","strawberry","草莓"],["seed","lettuce","生菜"],["seed","carrot","胡萝卜"],["seed","tomato","番茄"],["seed","corn","玉米"],["seed","sunflower","向日葵"],["seed","pea","豌豆"],["seed","onion","洋葱"],["seed","blueberry","蓝莓"],["seed","potato","土豆"],["seed","cucumber","黄瓜"],["seed","grape","葡萄"],["seed","eggplant","茄子"],["seed","pumpkin","南瓜"],["seed","chili","辣椒"],["seed","cabbage","白菜"],["seed","watermelon","西瓜"],["seed","mushroom","蘑菇"],["seed","nightpea","夜豌豆"],["seed","pineapple","菠萝"],["seed","cherry","樱桃"],["seed","peach","桃子"],["seed","moonmelon","月瓜"],["seed","starberry","星光莓"],["seed","kumquat","金桔"],["seed","dragonfruit","火龙果"],["seed","crystalberry","水晶莓"],["seed","rainbowfruit","彩虹果"],["seed","auroralotus","星辉莲"]$rp$);
    IF v_new = v_def THEN
      RAISE EXCEPTION 'town_shop_prices seed catalog not found';
    END IF;
    EXECUTE v_new;
  END IF;

  -- Neighbor orders ask for regular crops only.
  v_def := pg_get_functiondef('private.town_neighbor_orders_ensure(uuid,date)'::regprocedure);
  v_new := regexp_replace(v_def, $re$v_seeds text\[\] := ARRAY\[[^]]*\];$re$, $rp$v_seeds text[] := ARRAY['strawberry','lettuce','carrot','tomato','corn','sunflower','pea','onion','blueberry','potato','cucumber','grape','eggplant','pumpkin','chili','cabbage','watermelon','mushroom','nightpea','pineapple','cherry','peach','moonmelon','starberry'];$rp$);
  IF v_new = v_def AND position('peach' in v_def) = 0 THEN
    RAISE EXCEPTION 'neighbor order seed list not found';
  END IF;
  EXECUTE v_new;
END;
$migration$;

ALTER TABLE private.town_yard_seeds DROP CONSTRAINT town_yard_seeds_seed_key_check;
ALTER TABLE private.town_yard_seeds ADD CONSTRAINT town_yard_seeds_seed_key_check
  CHECK (seed_key = ANY (ARRAY['strawberry','lettuce','carrot','tomato','corn','sunflower','pea','onion','blueberry','potato','cucumber','grape','eggplant','pumpkin','chili','cabbage','watermelon','mushroom','nightpea','pineapple','cherry','peach','moonmelon','starberry','kumquat','dragonfruit','crystalberry','rainbowfruit','auroralotus']));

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
  v_free integer := 0;
  v_owned integer := 0;
  v_used_seed boolean := false;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'login_required'); END IF;
  IF private.is_points_blocked(v_uid) THEN RETURN jsonb_build_object('ok', false, 'error', 'points_blocked'); END IF;
  IF p_plot_idx IS NULL OR p_plot_idx < 0 OR p_plot_idx > 11 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_plot');
  END IF;
  SELECT price, sell, yield_qty, grow_sec INTO v_price, v_sell, v_yield, v_grow
  FROM private.town_yard_seed_spec(p_seed_key);
  IF v_price IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unknown_seed'); END IF;

  -- Member crops: membership decided by active_member_tiers; generic free seeds cannot plant them.
  IF p_seed_key IN ('kumquat','dragonfruit','crystalberry','rainbowfruit','auroralotus')
     AND NOT EXISTS (SELECT 1 FROM public.active_member_tiers() t WHERE t.user_id = v_uid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'member_required');
  END IF;

  SELECT COALESCE(points, 0) INTO v_points FROM public.profiles WHERE id = v_uid FOR UPDATE;
  -- Use one matching bundle seed, otherwise one streak seed-pack credit.
  IF p_seed_key NOT IN ('kumquat','dragonfruit','crystalberry','rainbowfruit','auroralotus') THEN
    SELECT qty INTO v_free FROM private.town_yard_free_seeds WHERE user_id = v_uid FOR UPDATE;
  END IF;
  UPDATE private.town_yard_seeds SET qty = qty - 1
    WHERE user_id = v_uid AND seed_key = p_seed_key AND qty > 0
    RETURNING qty INTO v_owned;
  IF FOUND THEN
    v_used_seed := true;
    v_price := 0;
    v_free := COALESCE(v_free, 0);
  ELSIF p_seed_key NOT IN ('kumquat','dragonfruit','crystalberry','rainbowfruit','auroralotus') THEN
  IF COALESCE(v_free, 0) > 0 THEN
    UPDATE private.town_yard_free_seeds SET qty = qty - 1 WHERE user_id = v_uid;
    v_price := 0;
    v_free := v_free - 1;
  ELSIF EXISTS (SELECT 1 FROM public.farm_profiles WHERE user_id = v_uid AND seeds > 0) THEN
    -- t261: cafe / farm ordinary seeds can be planted in the yard
    UPDATE public.farm_profiles SET seeds = seeds - 1, updated_at = now() WHERE user_id = v_uid;
    v_price := 0;
    v_free := 0;
  ELSIF EXISTS (SELECT 1 FROM public.town_inventory WHERE user_id = v_uid AND item_key = 'seeds' AND qty > 0) THEN
    UPDATE public.town_inventory SET qty = qty - 1 WHERE user_id = v_uid AND item_key = 'seeds';
    v_price := 0;
    v_free := 0;
  ELSE
    v_free := 0;
  END IF;
  END IF;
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

  RETURN jsonb_build_object('ok', true, 'seed_inventory', COALESCE((SELECT jsonb_object_agg(seed_key, qty) FROM private.town_yard_seeds WHERE user_id = v_uid AND qty > 0), '{}'::jsonb), 'used_seed_inventory', v_used_seed, 'free_seeds', COALESCE(v_free, 0) + private.t261_extra_seeds(v_uid), 'points', v_points - v_price, 'price', v_price, 'ready_at', v_ready);
END;
$function$

